import { Medicine } from "../models/Medicine.js";
import { Pharmacy } from "../models/Pharmacy.js";
import { Stock } from "../models/Stock.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const catalogFields = [
  "name",
  "genericName",
  "brand",
  "strength",
  "dosageForm",
  "category",
  "description",
  "prescriptionRequired",
];

async function findOwnedPharmacy(userId) {
  const pharmacy = await Pharmacy.findOne({ owner: userId });
  if (!pharmacy) {
    throw new AppError(404, "Pharmacy profile was not found.", "PHARMACY_NOT_FOUND");
  }
  return pharmacy;
}

function assertApproved(pharmacy) {
  if (pharmacy.approvalStatus !== "approved") {
    throw new AppError(
      403,
      "Your pharmacy must be approved before managing its public inventory.",
      "PHARMACY_NOT_APPROVED",
    );
  }
}

function serializeMedicineStock(medicine, stock) {
  const expired = stock.expiresAt && stock.expiresAt <= new Date();
  return {
    id: medicine._id.toString(),
    stockId: stock._id.toString(),
    name: medicine.name,
    genericName: medicine.genericName,
    brand: medicine.brand,
    strength: medicine.strength,
    dosageForm: medicine.dosageForm,
    category: medicine.category,
    description: medicine.description,
    prescriptionRequired: medicine.prescriptionRequired,
    unitPrice: stock.unitPrice,
    currency: stock.currency,
    quantity: stock.quantity,
    availability: stock.quantity > 0 && !expired ? "available" : "unavailable",
    expiresAt: stock.expiresAt,
    updatedAt: stock.updatedAt,
  };
}

export const getMyDashboard = asyncHandler(async (request, response) => {
  const pharmacy = await Pharmacy.findOne({ owner: request.user.id }).populate(
    "owner",
    "name email phone",
  );
  if (!pharmacy) {
    throw new AppError(404, "Pharmacy profile was not found.", "PHARMACY_NOT_FOUND");
  }

  const stocks = await Stock.find({ pharmacy: pharmacy._id })
    .select("quantity expiresAt")
    .lean();
  const now = new Date();
  const availableStocks = stocks.filter(
    (stock) => stock.quantity > 0 && (!stock.expiresAt || stock.expiresAt > now),
  );

  response.json({
    success: true,
    data: {
      pharmacy: {
        id: pharmacy.id,
        name: pharmacy.name,
        licenseNumber: pharmacy.licenseNumber,
        phone: pharmacy.phone,
        address: pharmacy.address,
        location: pharmacy.location,
        approvalStatus: pharmacy.approvalStatus,
        rejectionReason: pharmacy.rejectionReason,
        owner: pharmacy.owner,
      },
      summary: {
        totalMedicines: stocks.length,
        availableMedicines: availableStocks.length,
        availableStockCount: availableStocks.reduce(
          (total, stock) => total + stock.quantity,
          0,
        ),
      },
    },
  });
});

export const listMyMedicines = asyncHandler(async (request, response) => {
  const pharmacy = await findOwnedPharmacy(request.user.id);
  const stocks = await Stock.find({ pharmacy: pharmacy._id })
    .populate({
      path: "medicine",
      select:
        "name genericName brand strength dosageForm category description prescriptionRequired",
    })
    .sort({ updatedAt: -1, _id: 1 })
    .lean();

  response.json({
    success: true,
    data: {
      medicines: stocks
        .filter((stock) => stock.medicine)
        .map((stock) => serializeMedicineStock(stock.medicine, stock)),
    },
  });
});

export const addMyMedicine = asyncHandler(async (request, response) => {
  const pharmacy = await findOwnedPharmacy(request.user.id);
  assertApproved(pharmacy);

  const {
    unitPrice,
    quantity,
    ...medicineFields
  } = request.validated.body;
  const medicineIdentity = {
    name: medicineFields.name,
    brand: medicineFields.brand,
    strength: medicineFields.strength,
    dosageForm: medicineFields.dosageForm,
  };

  let medicine = await Medicine.findOne(medicineIdentity);

  if (!medicine) {
    try {
      medicine = await Medicine.create(medicineFields);
    } catch (error) {
      if (error.code !== 11000) throw error;
      medicine = await Medicine.findOne(medicineIdentity);
      if (!medicine) throw error;
    }
  }

  if (await Stock.exists({ pharmacy: pharmacy._id, medicine: medicine._id })) {
    throw new AppError(
      409,
      "This medicine is already listed by your pharmacy.",
      "MEDICINE_ALREADY_LISTED",
    );
  }

  let stock;
  try {
    stock = await Stock.create({
      pharmacy: pharmacy._id,
      medicine: medicine._id,
      unitPrice,
      quantity,
      updatedBy: request.user.id,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(
        409,
        "This medicine is already listed by your pharmacy.",
        "MEDICINE_ALREADY_LISTED",
      );
    }
    throw error;
  }

  response.status(201).json({
    success: true,
    data: { medicine: serializeMedicineStock(medicine, stock) },
  });
});

export const updateMyMedicine = asyncHandler(async (request, response) => {
  const pharmacy = await findOwnedPharmacy(request.user.id);
  assertApproved(pharmacy);

  const { medicineId } = request.validated.params;
  const updates = request.validated.body;
  const stock = await Stock.findOne({
    pharmacy: pharmacy._id,
    medicine: medicineId,
  });
  if (!stock) {
    throw new AppError(404, "This medicine is not listed by your pharmacy.", "STOCK_NOT_FOUND");
  }

  const medicine = await Medicine.findById(medicineId);
  if (!medicine) {
    throw new AppError(404, "Medicine catalog entry was not found.", "MEDICINE_NOT_FOUND");
  }

  const medicineUpdates = {};
  for (const field of catalogFields) {
    if (updates[field] !== undefined && updates[field] !== medicine[field]) {
      medicineUpdates[field] = updates[field];
    }
  }

  if (Object.keys(medicineUpdates).length > 0) {
    const otherPharmacyListings = await Stock.countDocuments({
      medicine: medicine._id,
      pharmacy: { $ne: pharmacy._id },
    });
    if (otherPharmacyListings > 0) {
      throw new AppError(
        409,
        "Medicine details are shared with other pharmacies and cannot be changed here.",
        "SHARED_MEDICINE_CATALOG",
      );
    }
    Object.assign(medicine, medicineUpdates);
    await medicine.save();
  }

  if (updates.unitPrice !== undefined) stock.unitPrice = updates.unitPrice;
  if (updates.quantity !== undefined) stock.quantity = updates.quantity;
  stock.updatedBy = request.user.id;
  await stock.save();

  response.json({
    success: true,
    data: { medicine: serializeMedicineStock(medicine, stock) },
  });
});

export const updateMyStock = asyncHandler(async (request, response) => {
  const pharmacy = await findOwnedPharmacy(request.user.id);
  assertApproved(pharmacy);

  const { medicineId } = request.validated.params;
  const stock = await Stock.findOne({
    pharmacy: pharmacy._id,
    medicine: medicineId,
  });
  if (!stock) {
    throw new AppError(404, "This medicine is not listed by your pharmacy.", "STOCK_NOT_FOUND");
  }

  const medicine = await Medicine.findById(medicineId);
  if (!medicine) {
    throw new AppError(404, "Medicine catalog entry was not found.", "MEDICINE_NOT_FOUND");
  }

  if (request.validated.body.quantity !== undefined) {
    stock.quantity = request.validated.body.quantity;
  }
  if (request.validated.body.unitPrice !== undefined) {
    stock.unitPrice = request.validated.body.unitPrice;
  }
  stock.updatedBy = request.user.id;
  await stock.save();

  response.json({
    success: true,
    data: { medicine: serializeMedicineStock(medicine, stock) },
  });
});

export const deleteMyMedicine = asyncHandler(async (request, response) => {
  const pharmacy = await findOwnedPharmacy(request.user.id);
  assertApproved(pharmacy);

  const { medicineId } = request.validated.params;
  const result = await Stock.deleteOne({
    pharmacy: pharmacy._id,
    medicine: medicineId,
  });
  if (result.deletedCount === 0) {
    throw new AppError(404, "This medicine is not listed by your pharmacy.", "STOCK_NOT_FOUND");
  }

  response.json({
    success: true,
    data: { medicineId },
  });
});
