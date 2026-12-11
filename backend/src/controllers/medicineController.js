import { Medicine } from "../models/Medicine.js";
import { Pharmacy } from "../models/Pharmacy.js";
import { Stock } from "../models/Stock.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toMedicineResult(medicine, stocks, pharmacyById) {
  const pharmacies = stocks.map((stock) => {
    const pharmacy = pharmacyById.get(stock.pharmacy.toString());
    const [longitude, latitude] = pharmacy.location.coordinates;
    const result = {
      id: pharmacy._id.toString(),
      name: pharmacy.name,
      phone: pharmacy.phone,
      address: pharmacy.address,
      location: pharmacy.location,
      latitude,
      longitude,
      quantity: stock.quantity,
      unitPrice: stock.unitPrice,
      currency: stock.currency,
      lastUpdated: stock.updatedAt,
    };

    if (pharmacy.distanceMeters !== undefined) {
      result.distanceKm = Number((pharmacy.distanceMeters / 1000).toFixed(2));
    }

    return result;
  });

  return {
    medicine: {
      id: medicine._id.toString(),
      name: medicine.name,
      genericName: medicine.genericName,
      brand: medicine.brand,
      strength: medicine.strength,
      dosageForm: medicine.dosageForm,
      category: medicine.category,
      prescriptionRequired: medicine.prescriptionRequired,
    },
    availablePharmacyCount: pharmacies.length,
    pharmacies,
  };
}

export const searchMedicines = asyncHandler(async (request, response) => {
  const {
    q,
    name,
    category,
    minPrice,
    maxPrice,
    availability,
    city,
    lat,
    lng,
    latitude,
    longitude,
    radiusKm,
    page,
    limit,
  } = request.validated.query;
  const searchTerm = name ?? q;
  const medicineFilter = { isActive: true };
  if (searchTerm) {
    const search = new RegExp(escapeRegex(searchTerm), "i");
    medicineFilter.$or = [
      { name: search },
      { genericName: search },
      { brand: search },
      { aliases: search },
    ];
  }
  if (category) {
    medicineFilter.category = new RegExp(escapeRegex(category), "i");
  }

  const userLatitude = latitude ?? lat;
  const userLongitude = longitude ?? lng;
  const activeOwners = await User.find({ role: "pharmacy", status: "active" }).distinct("_id");
  const pharmacyFilter = {
    approvalStatus: "approved",
    owner: { $in: activeOwners },
  };
  if (city) {
    pharmacyFilter["address.city"] = {
      $regex: escapeRegex(city),
      $options: "i",
    };
  }

  const pharmacyProjection = {
    name: 1,
    phone: 1,
    address: 1,
    location: 1,
    distanceMeters: 1,
  };
  let pharmacies;

  if (userLatitude !== undefined && userLongitude !== undefined) {
    pharmacies = await Pharmacy.aggregate([
      {
        $geoNear: {
          near: { type: "Point", coordinates: [userLongitude, userLatitude] },
          distanceField: "distanceMeters",
          key: "location",
          maxDistance: radiusKm * 1000,
          query: pharmacyFilter,
          spherical: true,
        },
      },
      { $limit: 250 },
      { $project: pharmacyProjection },
    ]);
  } else {
    pharmacies = await Pharmacy.find(pharmacyFilter)
      .select("name phone address location")
      .sort({ name: 1, _id: 1 })
      .limit(250)
      .lean();
  }

  const pharmacyIds = pharmacies.map((pharmacy) => pharmacy._id);
  const stockFilter = {
    pharmacy: { $in: pharmacyIds },
    quantity: { $gt: 0 },
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  };
  if (minPrice !== undefined || maxPrice !== undefined) {
    stockFilter.unitPrice = {};
    if (minPrice !== undefined) stockFilter.unitPrice.$gte = minPrice;
    if (maxPrice !== undefined) stockFilter.unitPrice.$lte = maxPrice;
  }

  const priceFilterActive = minPrice !== undefined || maxPrice !== undefined;
  let matchingMedicineIds;
  if (
    availability === "available" ||
    availability === "unavailable" ||
    priceFilterActive
  ) {
    matchingMedicineIds = pharmacies.length
      ? await Stock.distinct("medicine", stockFilter)
      : [];
    medicineFilter._id =
      availability === "unavailable"
        ? { $nin: matchingMedicineIds }
        : { $in: matchingMedicineIds };
  }

  const skip = (page - 1) * limit;
  const [medicines, total] = await Promise.all([
    Medicine.find(medicineFilter)
      .select(
        "name genericName brand strength dosageForm category description prescriptionRequired",
      )
      .sort({ name: 1, strength: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Medicine.countDocuments(medicineFilter),
  ]);
  if (medicines.length === 0) {
    return response.json({
      success: true,
      data: {
        results: [],
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      },
    });
  }

  const pharmacyById = new Map(
    pharmacies.map((pharmacy) => [pharmacy._id.toString(), pharmacy]),
  );
  const medicineIds = medicines.map((medicine) => medicine._id);
  const stocks = pharmacies.length
    ? await Stock.find({
        ...stockFilter,
        medicine: { $in: medicineIds },
      })
        .sort({ unitPrice: 1, quantity: -1, updatedAt: -1, _id: 1 })
        .limit(Math.min(medicines.length * pharmacies.length, 5000))
        .lean()
    : [];

  const stocksByMedicine = new Map();
  for (const stock of stocks) {
    const medicineId = stock.medicine.toString();
    const pharmacyId = stock.pharmacy.toString();
    const pharmacy = pharmacyById.get(pharmacyId);
    if (!pharmacy) continue;

    const groupedStocks = stocksByMedicine.get(medicineId) ?? [];
    groupedStocks.push(stock);
    stocksByMedicine.set(medicineId, groupedStocks);
  }

  response.json({
    success: true,
    data: {
      results: medicines.map((medicine) =>
        toMedicineResult(
          medicine,
          stocksByMedicine.get(medicine._id.toString()) ?? [],
          pharmacyById,
        ),
      ),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

