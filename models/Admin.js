const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
adminSchema.pre("save", async function (next) {
  try {

    if (!this.isModified("password")) {
      return next();
    }

    this.password = await bcrypt.hash(
      this.password,
      12
    );

    next();

  } catch (error) {
    next(error);
  }
});

// Compare password method
adminSchema.methods.comparePassword =
  async function (candidatePassword) {

    return bcrypt.compare(
      candidatePassword,
      this.password
    );
  };

// Remove password from JSON response
adminSchema.methods.toJSON =
  function () {

    const adminObject =
      this.toObject();

    delete adminObject.password;

    return adminObject;
  };

module.exports =
  mongoose.model(
    "Admin",
    adminSchema
  );