import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['Citizen', 'Admin'], default: 'Citizen' },
    profilePic: { type: String, default: null }, // Path to profile picture
    points: { type: Number, default: 0 },
    badges: [
      {
        name: { type: String, required: true },
        description: { type: String },
        awardedAt: { type: Date, default: Date.now }
      }
    ],
    pointsHistory: [
      {
        points: { type: Number, required: true },
        reason: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

// Auto-hash password before saving
userSchema.pre('save', async function (next) {
  // Only run this if the password was actually modified
  if (!this.isModified('password')) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Helper method to compare entered password with hashed password in DB
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;