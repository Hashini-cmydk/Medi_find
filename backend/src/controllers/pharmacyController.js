import { Pharmacy } from "../models/Pharmacy.js";
import { Stock } from "../models/Stock.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateAuthToken } from "../utils/jwt.js";
import { hashPassword } from "../utils/password.js";
import { toPublicUser } from "../utils/publicUser.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function publicPharmacy(pharmacy, distanceMeters = undefined) {
  const [longitude, latitude] = pharmacy.location.coordinates;
  const result = {
    id: pharmacy._id.toString(),
    name: pharmacy.name,
    phone: pharmacy.phone,
    address: pharmacy.address,
    location: pharmacy.location,
    latitude,
    longitude,
    createdAt: pharmacy.createdAt,
  };

  if (distanceMeters !== undefined) {
    result.distanceKm = Number((distanceMeters / 1000).toFixed(2));
  }

  return result;
}

function distanceInKm(latitudeA, longitudeA, latitudeB, longitudeB) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(latitudeB - latitudeA);
  const longitudeDelta = radians(longitudeB - longitudeA);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(latitudeA)) *
      Math.cos(radians(latitudeB)) *
      Math.sin(longitudeDelta / 2) ** 2;
  const boundedHaversine = Math.min(1, Math.max(0, haversine));

  return Number(
    (6371 *
      2 *
      Math.atan2(
        Math.sqrt(boundedHaversine),
        Math.sqrt(1 - boundedHaversine),
      )).toFixed(2),
  );
}

export const listPharmacies = asyncHandler(async (request, response) => {
  const { q, city, lat, lng, radiusKm, page, limit } = request.validated.query;
  const activeOwners = await User.find({ role: "pharmacy", status: "active" }).distinct("_id");
  const filter = {
    approvalStatus: "approved",
    owner: { $in: activeOwners },
  };

  if (city) {
    filter["address.city"] = { $regex: escapeRegex(city), $options: "i" };
  }

  if (q) {
    filter.name = { $regex: escapeRegex(q), $options: "i" };
  }

  const skip = (page - 1) * limit;
  let pharmacies;
  let total;

  if (lat !== undefined && lng !== undefined) {
    const [result = { pharmacies: [], total: [] }] = await Pharmacy.aggregate([
      {
        $geoNear: {
          near: { type: "Point", coordinates: [lng, lat] },
          distanceField: "distanceMeters",
          key: "location",
          maxDistance: radiusKm * 1000,
          query: filter,
          spherical: true,
        },
      },
      {
        $facet: {
          pharmacies: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                name: 1,
                phone: 1,
                address: 1,
                location: 1,
                createdAt: 1,
                distanceMeters: 1,
              },
            },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);

    pharmacies = result.pharmacies.map((pharmacy) =>
      publicPharmacy(pharmacy, pharmacy.distanceMeters),
    );
    total = result.total[0]?.count ?? 0;
  } else {
    const [documents, count] = await Promise.all([
      Pharmacy.find(filter)
        .select("name phone address location createdAt")
        .sort({ createdAt: -1, _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Pharmacy.countDocuments(filter),
    ]);

    pharmacies = documents.map((pharmacy) => publicPharmacy(pharmacy));
    total = count;
  }

  response.json({
    success: true,
    data: {
      pharmacies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

export const registerPharmacy = asyncHandler(async (request, response) => {
  const {
    ownerName,
    email,
    password,
    phone,
    pharmacyName,
    licenseNumber,
    address,
    location,
    termsAccepted,
  } = request.validated.body;

  if (await User.exists({ email })) {
    throw new AppError(409, "An account with this email already exists.", "EMAIL_IN_USE");
  }

  if (await Pharmacy.exists({ licenseNumber })) {
    throw new AppError(
      409,
      "A pharmacy with this license number is already registered.",
      "LICENSE_IN_USE",
    );
  }

  const user = await User.create({
    name: ownerName,
    email,
    passwordHash: await hashPassword(password),
    phone,
    role: "pharmacy",
  });

  let pharmacy;
  try {
    pharmacy = await Pharmacy.create({
      owner: user._id,
      name: pharmacyName,
      licenseNumber,
      phone,
      address,
      location: {
        type: "Point",
        coordinates: [location.lng, location.lat],
      },
      termsAcceptedAt: termsAccepted ? new Date() : null,
      approvalStatus: "pending",
    });
  } catch (error) {
    try {
      await User.deleteOne({ _id: user._id });
    } catch (cleanupError) {
      console.error("Could not remove incomplete pharmacy owner account:", cleanupError.message);
    }
    throw error;
  }

  response.status(201).json({
    success: true,
    data: {
      user: toPublicUser(user),
      pharmacy: {
        id: pharmacy.id,
        name: pharmacy.name,
        approvalStatus: pharmacy.approvalStatus,
      },
      token: generateAuthToken(user),
    },
  });
});

export const getMyPharmacy = asyncHandler(async (request, response) => {
  const pharmacy = await Pharmacy.findOne({ owner: request.user.id }).populate(
    "owner",
    "name email phone",
  );

  if (!pharmacy) {
    throw new AppError(404, "Pharmacy profile was not found.", "PHARMACY_NOT_FOUND");
  }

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
        reviewedAt: pharmacy.reviewedAt,
        owner: pharmacy.owner,
        createdAt: pharmacy.createdAt,
        updatedAt: pharmacy.updatedAt,
      },
    },
  });
});

export const getPharmacyDetails = asyncHandler(async (request, response) => {
  const { pharmacyId } = request.validated.params;
  const { latitude: originLatitude, longitude: originLongitude } = request.validated.query;
  const pharmacy = await Pharmacy.findOne({
    _id: pharmacyId,
    approvalStatus: "approved",
  }).lean();

  if (!pharmacy) {
    throw new AppError(404, "Pharmacy was not found.", "PHARMACY_NOT_FOUND");
  }
  if (
    !(await User.exists({
      _id: pharmacy.owner,
      role: "pharmacy",
      status: "active",
    }))
  ) {
    throw new AppError(404, "Pharmacy was not found.", "PHARMACY_NOT_FOUND");
  }

  const stocks = await Stock.find({
    pharmacy: pharmacy._id,
    quantity: { $gt: 0 },
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  })
    .populate({
      path: "medicine",
      match: { isActive: true },
      select: "name genericName brand strength dosageForm category prescriptionRequired",
    })
    .sort({ updatedAt: -1, _id: 1 })
    .lean();

  response.json({
    success: true,
    data: {
      pharmacy: {
        id: pharmacy._id.toString(),
        name: pharmacy.name,
        phone: pharmacy.phone,
        address: pharmacy.address,
        location: pharmacy.location,
        latitude: pharmacy.location.coordinates[1],
        longitude: pharmacy.location.coordinates[0],
        ...(originLatitude !== undefined
          ? {
              distanceKm: distanceInKm(
                originLatitude,
                originLongitude,
                pharmacy.location.coordinates[1],
                pharmacy.location.coordinates[0],
              ),
            }
          : {}),
        medicines: stocks
          .filter((stock) => stock.medicine)
          .map((stock) => ({
            id: stock.medicine._id.toString(),
            name: stock.medicine.name,
            genericName: stock.medicine.genericName,
            brand: stock.medicine.brand,
            strength: stock.medicine.strength,
            dosageForm: stock.medicine.dosageForm,
            category: stock.medicine.category,
            prescriptionRequired: stock.medicine.prescriptionRequired,
            quantity: stock.quantity,
            unitPrice: stock.unitPrice,
            currency: stock.currency,
            lastUpdated: stock.updatedAt,
          })),
      },
    },
  });
});

