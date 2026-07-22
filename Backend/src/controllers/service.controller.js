const Service = require("../models/service.model");
const Review = require("../models/review.model");
const { uploadMultipleToCloudinary } = require("../services/cloudinary.service");

// GET /services — with pagination, filters, sortBy
async function getAllService(req, res) {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      search,
      sortBy = "newest",
      page = 1,
      limit = 10
    } = req.query;

    // Build filter
    let filter = { isActive: true };
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    // Build sort
    let sort = {};
    if (sortBy === "rating") sort = { rating: -1 };
    else if (sortBy === "price") sort = { price: 1 };
    else sort = { createdAt: -1 }; // newest (default)

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [services, total] = await Promise.all([
      Service.find(filter)
        .populate("provider", "name email profileImage")
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Service.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: services,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// GET /services/:id — includes recent reviews inline
async function getServiceById(req, res) {
  try {
    const service = await Service.findById(req.params.id)
      .populate("provider", "name email profileImage rating");

    if (!service) return res.status(404).json({ message: "Service not found" });

    // Attach recent reviews
    const reviews = await Review.find({ service: service._id })
      .populate("user", "name profileImage")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: { ...service.toObject(), reviews }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// POST /services — multipart/form-data with optional image uploads
async function createService(req, res) {
  try {
    const { title, description, category, price, duration } = req.body;

    if (!title || !description || !category || !price) {
      return res.status(400).json({
        message: "title, description, category, and price are required"
      });
    }

    // Upload images to Cloudinary if provided
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      const uploads = await uploadMultipleToCloudinary(
        req.files.map(f => f.path),
        "smartservice/services"
      );
      imageUrls = uploads.map(u => u.url);
    }

    const service = await Service.create({
      title,
      description,
      category,
      price: Number(price),
      duration: duration || null,
      images: imageUrls,
      provider: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// PUT /services/:id
async function updateService(req, res) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this service" });
    }

    const { title, description, category, price, duration, images, isActive } = req.body;

    if (title !== undefined) service.title = title;
    if (description !== undefined) service.description = description;
    if (category !== undefined) service.category = category;
    if (price !== undefined) service.price = Number(price);
    if (duration !== undefined) service.duration = duration;
    if (images !== undefined) service.images = images;
    if (isActive !== undefined) service.isActive = isActive;

    await service.save();

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: service
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// DELETE /services/:id
async function deleteService(req, res) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this service" });
    }

    await Service.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: "Service deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { createService, getAllService, getServiceById, updateService, deleteService };
