import { Pharmacy } from "../models/Pharmacy.js";
import { Medicine } from "../models/Medicine.js";
import { Stock } from "../models/Stock.js";
import { AdminBootstrapLock } from "../models/AdminBootstrapLock.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { hashPassword } from "../utils/password.js";
import { toPublicUser } from "../utils/publicUser.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const createAdminAccount = asyncHandler(async (request, response) => {
  const { name, email, phone, password } = request.validated.body;

  const isAuthenticatedAdmin = request.user?.role === "admin";
  if (request.user && !isAuthenticatedAdmin) {
    throw new AppError(403, "Only administrators can create admin accounts.", "ADMIN_ROLE_REQUIRED");
  }

  let bootstrapLock;
  if (!isAuthenticatedAdmin) {
    if (await User.exists({ role: "admin" })) {
      throw new AppError(
        409,
        "Initial admin setup is complete. Sign in as an administrator to create another account.",
        "ADMIN_BOOTSTRAP_CLOSED",
      );
    }

    await AdminBootstrapLock.deleteOne({
      _id: "initial-admin",
      expiresAt: { $lte: new Date() },
    });

    try {
      bootstrapLock = await AdminBootstrapLock.create({
        _id: "initial-admin",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      });
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError(
          409,
          "Initial admin setup is already in progress. Try again shortly.",
          "ADMIN_BOOTSTRAP_IN_PROGRESS",
        );
      }
      throw error;
    }

    if (await User.exists({ role: "admin" })) {
      await AdminBootstrapLock.deleteOne({ _id: bootstrapLock._id });
      throw new AppError(
        409,
        "Initial admin setup is complete. Sign in as an administrator to create another account.",
        "ADMIN_BOOTSTRAP_CLOSED",
      );
    }
  }

  if (await User.exists({ email })) {
    if (bootstrapLock) {
      await AdminBootstrapLock.deleteOne({ _id: bootstrapLock._id });
    }
    throw new AppError(409, "An account with this email already exists.", "EMAIL_IN_USE");
  }

  let user;
  try {
    user = await User.create({
      name,
      email,
      phone,
      passwordHash: await hashPassword(password),
      role: "admin",
    });
  } catch (error) {
    if (bootstrapLock) {
      await AdminBootstrapLock.deleteOne({ _id: bootstrapLock._id }).catch((cleanupError) => {
        console.error("Failed to release initial admin setup lock:", cleanupError);
      });
    }
    if (error.code === 11000) {
      throw new AppError(409, "An account with this email already exists.", "EMAIL_IN_USE");
    }
    throw error;
  }

  if (bootstrapLock) {
    await AdminBootstrapLock.deleteOne({ _id: bootstrapLock._id }).catch((cleanupError) => {
      console.error("Failed to release initial admin setup lock:", cleanupError);
    });
  }

  response.status(201).json({
    success: true,
    data: { user: toPublicUser(user) },
  });
});

export const listPendingPharmacies = asyncHandler(async (request, response) => {
  const { page, limit } = request.validated.query;
  const filter = { approvalStatus: "pending" };
  const skip = (page - 1) * limit;

  const [pharmacies, total] = await Promise.all([
    Pharmacy.find(filter)
      .populate("owner", "name email phone")
      .sort({ createdAt: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Pharmacy.countDocuments(filter),
  ]);

  response.json({
    success: true,
    data: {
      pharmacies: pharmacies.map((pharmacy) => ({
        id: pharmacy._id.toString(),
        name: pharmacy.name,
        licenseNumber: pharmacy.licenseNumber,
        phone: pharmacy.phone,
        address: pharmacy.address,
        location: pharmacy.location,
        owner: pharmacy.owner,
        submittedAt: pharmacy.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

export const getDashboard = asyncHandler(async (_request, response) => {
  const now = new Date();
  const [
    totalUsers,
    activeUsers,
    disabledUsers,
    customerCount,
    pharmacyOwnerCount,
    totalPharmacies,
    pendingPharmacies,
    approvedPharmacies,
    rejectedPharmacies,
    totalMedicines,
    activeMedicines,
    stockSummary = [],
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: "active" }),
    User.countDocuments({ status: "disabled" }),
    User.countDocuments({ role: "customer" }),
    User.countDocuments({ role: "pharmacy" }),
    Pharmacy.countDocuments(),
    Pharmacy.countDocuments({ approvalStatus: "pending" }),
    Pharmacy.countDocuments({ approvalStatus: "approved" }),
    Pharmacy.countDocuments({ approvalStatus: "rejected" }),
    Medicine.countDocuments(),
    Medicine.countDocuments({ isActive: true }),
    Stock.aggregate([
      {
        $match: {
          quantity: { $gt: 0 },
          $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
        },
      },
      {
        $group: {
          _id: null,
          availableStockListings: { $sum: 1 },
          availableStockUnits: { $sum: "$quantity" },
        },
      },
    ]),
  ]);
  const inventory = stockSummary[0] ?? {
    availableStockListings: 0,
    availableStockUnits: 0,
  };

  response.json({
    success: true,
    data: {
      totalUsers,
      totalPharmacies,
      pendingPharmacyApprovals: pendingPharmacies,
      totalMedicines,
      systemStatistics: {
        activeUsers,
        disabledUsers,
        customerCount,
        pharmacyOwnerCount,
        approvedPharmacies,
        rejectedPharmacies,
        activeMedicines,
        availableStockListings: inventory.availableStockListings,
        availableStockUnits: inventory.availableStockUnits,
      },
    },
  });
});

export const listPharmacies = asyncHandler(async (request, response) => {
  const { status, q, page, limit } = request.validated.query;
  const filter = {};
  if (status !== "all") filter.approvalStatus = status;
  if (q) {
    const search = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { name: search },
      { licenseNumber: search },
      { "address.city": search },
    ];
  }

  const skip = (page - 1) * limit;
  const [pharmacies, total] = await Promise.all([
    Pharmacy.find(filter)
      .populate("owner", "name email phone status")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Pharmacy.countDocuments(filter),
  ]);

  response.json({
    success: true,
    data: {
      pharmacies: pharmacies.map((pharmacy) => ({
        id: pharmacy._id.toString(),
        name: pharmacy.name,
        licenseNumber: pharmacy.licenseNumber,
        phone: pharmacy.phone,
        address: pharmacy.address,
        location: pharmacy.location,
        approvalStatus: pharmacy.approvalStatus,
        rejectionReason: pharmacy.rejectionReason,
        owner: pharmacy.owner,
        reviewedBy: pharmacy.reviewedBy,
        reviewedAt: pharmacy.reviewedAt,
        submittedAt: pharmacy.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

export const getPharmacyDetails = asyncHandler(async (request, response) => {
  const { pharmacyId } = request.validated.params;
  const pharmacy = await Pharmacy.findById(pharmacyId)
    .populate("owner", "name email phone role status createdAt")
    .populate("reviewedBy", "name email")
    .lean();

  if (!pharmacy) {
    throw new AppError(404, "Pharmacy was not found.", "PHARMACY_NOT_FOUND");
  }

  const [inventory = {}] = await Stock.aggregate([
    { $match: { pharmacy: pharmacy._id } },
    {
      $group: {
        _id: null,
        totalMedicineListings: { $sum: 1 },
        totalStockUnits: { $sum: "$quantity" },
        availableMedicineListings: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $gt: ["$quantity", 0] },
                  {
                    $or: [
                      { $eq: ["$expiresAt", null] },
                      { $gt: ["$expiresAt", new Date()] },
                    ],
                  },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  response.json({
    success: true,
    data: {
      pharmacy: {
        id: pharmacy._id.toString(),
        name: pharmacy.name,
        licenseNumber: pharmacy.licenseNumber,
        phone: pharmacy.phone,
        address: pharmacy.address,
        location: pharmacy.location,
        approvalStatus: pharmacy.approvalStatus,
        rejectionReason: pharmacy.rejectionReason,
        owner: pharmacy.owner
          ? {
              id: pharmacy.owner._id.toString(),
              name: pharmacy.owner.name,
              email: pharmacy.owner.email,
              phone: pharmacy.owner.phone,
              role: pharmacy.owner.role,
              status: pharmacy.owner.status,
              createdAt: pharmacy.owner.createdAt,
            }
          : null,
        reviewedBy: pharmacy.reviewedBy
          ? {
              id: pharmacy.reviewedBy._id.toString(),
              name: pharmacy.reviewedBy.name,
              email: pharmacy.reviewedBy.email,
            }
          : null,
        reviewedAt: pharmacy.reviewedAt,
        submittedAt: pharmacy.createdAt,
      },
      inventory: {
        totalMedicineListings: inventory.totalMedicineListings ?? 0,
        totalStockUnits: inventory.totalStockUnits ?? 0,
        availableMedicineListings: inventory.availableMedicineListings ?? 0,
      },
    },
  });
});

export const listUsers = asyncHandler(async (request, response) => {
  const { role, status, q, page, limit } = request.validated.query;
  const filter = { role: { $in: role === "all" ? ["customer", "pharmacy"] : [role] } };
  if (status !== "all") filter.status = status;
  if (q) {
    const search = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: search }, { email: search }, { phone: search }];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email phone role status createdAt")
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const ownerIds = users
    .filter((user) => user.role === "pharmacy")
    .map((user) => user._id);
  const pharmacies = ownerIds.length
    ? await Pharmacy.find({ owner: { $in: ownerIds } })
        .select("owner name approvalStatus")
        .lean()
    : [];
  const pharmacyByOwner = new Map(
    pharmacies.map((pharmacy) => [pharmacy.owner.toString(), pharmacy]),
  );

  response.json({
    success: true,
    data: {
      users: users.map((user) => {
        const pharmacy = pharmacyByOwner.get(user._id.toString());
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          createdAt: user.createdAt,
          ...(pharmacy
            ? {
                pharmacy: {
                  id: pharmacy._id.toString(),
                  name: pharmacy.name,
                  approvalStatus: pharmacy.approvalStatus,
                },
              }
            : {}),
        };
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

export const getUserDetails = asyncHandler(async (request, response) => {
  const { userId } = request.validated.params;
  const user = await User.findOne({
    _id: userId,
    role: { $in: ["customer", "pharmacy"] },
  })
    .select("name email phone role status createdAt updatedAt")
    .lean();

  if (!user) {
    throw new AppError(404, "User was not found.", "USER_NOT_FOUND");
  }

  const pharmacy = user.role === "pharmacy"
    ? await Pharmacy.findOne({ owner: user._id })
        .select("name licenseNumber phone address approvalStatus rejectionReason")
        .lean()
    : null;

  response.json({
    success: true,
    data: {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      pharmacy: pharmacy
        ? {
            id: pharmacy._id.toString(),
            name: pharmacy.name,
            licenseNumber: pharmacy.licenseNumber,
            phone: pharmacy.phone,
            address: pharmacy.address,
            approvalStatus: pharmacy.approvalStatus,
            rejectionReason: pharmacy.rejectionReason,
          }
        : null,
    },
  });
});

export const updateUserStatus = asyncHandler(async (request, response) => {
  const { userId } = request.validated.params;
  const { status } = request.validated.body;
  const user = await User.findOne({
    _id: userId,
    role: { $in: ["customer", "pharmacy"] },
  });

  if (!user) {
    throw new AppError(404, "User was not found.", "USER_NOT_FOUND");
  }

  user.status = status;
  await user.save();

  response.json({
    success: true,
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    },
  });
});

export const reviewPharmacy = asyncHandler(async (request, response) => {
  const { pharmacyId } = request.validated.params;
  const { status, rejectionReason } = request.validated.body;
  const pharmacy = await Pharmacy.findById(pharmacyId);

  if (!pharmacy) {
    throw new AppError(404, "Pharmacy was not found.", "PHARMACY_NOT_FOUND");
  }

  if (pharmacy.approvalStatus !== "pending") {
    throw new AppError(
      409,
      "Only pending pharmacy applications can be reviewed.",
      "PHARMACY_ALREADY_REVIEWED",
    );
  }

  pharmacy.approvalStatus = status;
  pharmacy.rejectionReason = status === "rejected" ? rejectionReason : null;
  pharmacy.reviewedBy = request.user.id;
  pharmacy.reviewedAt = new Date();
  await pharmacy.save();

  response.json({
    success: true,
    data: {
      pharmacy: {
        id: pharmacy.id,
        name: pharmacy.name,
        approvalStatus: pharmacy.approvalStatus,
        rejectionReason: pharmacy.rejectionReason,
        reviewedBy: pharmacy.reviewedBy,
        reviewedAt: pharmacy.reviewedAt,
      },
    },
  });
});

