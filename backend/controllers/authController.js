import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import cloudinary from "../config/cloudinary.js";
import sendEmail from "../utils/sendEmail.js";
import fs from "fs";
import OTPModel from "../models/otp.js";
// ============================================
// Helper Function – Token banao aur bhejo
// ============================================
const sendTokenResponse = (user, statusCode, res) => {
  // Step 1 – Token banao
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });

  // Step 2 – Cookie options
  const options = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 din
    httpOnly: true, // JS se access nahi hoga
    secure: true, // ← HTTPS ke liye zaroori
    sameSite: "none", // ← Cross-site cookies allow karo
  };

  // Step 3 – Password response mein mat bhejo
  user.password = undefined;

  // Step 4 – Cookie + Response bhejo
  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
    user,
  });
};
// ============================================
// Register – Naya User Banao
// ============================================
const register = async (req, res) => {
  try {
    // Step 1 – Request se data lo
    const { name, email, password } = req.body;

    // Step 2 – Sab fields check karo
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All Fields Required! ❌",
      });
    }

    // Step 3 – Email pehle se exist karta hai?
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email Already Registered! ❌",
      });
    }

    // Step 4 – Naya user banao
    const user = await User.create({
      name,
      email,
      password, // Model mein auto hash hoga
    });

    const otp = crypto.randomInt(100000, 999999).toString();

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });

 const verifyUrl = `http://localhost:5173/email-verify?token=${token}`;

const message = `
  <h2>Welcome to App!</h2>
  <p>Thank you for signing up. To complete your registration, 
  please verify your email address by clicking the button below:</p>
  <a href="${verifyUrl}" 
     style="
       background-color: blue;
       color: white;
       padding: 10px 20px;
       text-decoration: none;
       border-radius: 5px;
       display: inline-block;
     ">
    Click to Verify
  </a>
`;
    await sendEmail({
      email: user.email,
      subject: "Email Verification",
      message,
    });

 
    // Step 5 – Token bhejo
    // sendTokenResponse(user, 201, res);
    
       res.status(201).json({// 201 Created
      success: true,
      message: "User Created",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ============================================
// Login – User Login Karo
// ============================================
const login = async (req, res) => {
  try {
    // Step 1 – Request se data lo
    const { email, password } = req.body;

    // Step 2 – Sab fields check karo
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email aur password zaroor dalo! ❌",
      });
    }

    // Step 3 – User find karo password ke saath
    const user = await User.findOne({ email }).select("+password");

    // Step 4 – User mila ya nahi
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid Email & Password! ❌",
      });
    }

    // Step 5 – Password check karo
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid Email & Password! ❌",
      });
    }

    if(!user.isVerified){
        return res.status(401).json({
        success: false,
        message: "⚠️ Your email is not verified. Please check your inbox and verify your email to continue.",
      });

    }
  
     user.isLoggedIn = true,
     await user.save()
  
    // Step 6 – Token bhejo
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ============================================
// Logout – User Logout Karo
// ============================================
const logout = async (req, res) => {
  try {
    //Cookie ko empty karke expire karo
    res.cookie("token", "none", {
      expires: new Date(Date.now() + 5 * 1000), // 5 second mein expire
      httpOnly: true,
    });    
      const response = await User.findByIdAndUpdate({_id:req.user._id},{isLoggedIn:false})
    
    
    res.status(200).json({
      success: true,
      message: "Logout ho gaye! 👋",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  let user;
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email zaroor dalo! ❌",
      });
    }

    user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Yeh email registered nahi hai! ❌",
      });
    }

    const otp = crypto.randomInt(100000, 999999).toString();

    user.resetPasswordOTP = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    // ← yeh important hai — validation skip karo
    await user.save({ validateBeforeSave: false });

    console.log("Original OTP:", otp);
    console.log("DB mein save hua:", user.resetPasswordOTP);

    const message = `
            <h2>HealthMate Password Reset</h2>
            <p>Tumhara OTP hai:</p>
            <h1 style="color: blue;">${otp}</h1>
            <p>Yeh OTP 10 minute mein expire ho jayega!</p>
            <p>Agar tumne request nahi ki to ignore karo.</p>
        `;

    await sendEmail({
      email: user.email,
      subject: "HealthMate Password Reset OTP",
      message,
    });

    res.status(200).json({
      success: true,
      message: "OTP email pe bhej diya! 📧",
    });
  } catch (error) {
    if (user) {
      user.resetPasswordOTP = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ============================================
// Reset Password – Naya Password Set Karo
// ============================================
const resetPassword = async (req, res) => {
  try {
    // Step 1 – OTP aur naya password lo
    const { otp, newPassword } = req.body;

    if (!otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "OTP aur naya password zaroor dalo! ❌",
      });
    }

    // Step 2 – Jo OTP aaya usse hash karo
    const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex");

    // Step 3 – User find karo hashed OTP se
    // Aur check karo OTP expire tو nahi hua
    const user = await User.findOne({
      resetPasswordOTP: hashedOTP,
      resetPasswordExpire: { $gt: Date.now() }, // $gt = greater than
    });

    // Step 4 – User mila ya nahi
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP! ❌",
      });
    }

    // Step 5 – Naya password set karo
    user.password = newPassword;

    // Step 6 – OTP fields saaf karo
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    // Step 7 – Token bhejo
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ============================================
// Update Password – Purana Password Badlo
// ============================================
const updatePassword = async (req, res) => {
  try {
    // Step 1 – Purana aur naya password lo
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Purana aur naya password zaroor dalo! ❌",
      });
    }

    // Step 2 – User find karo password ke saath
    const user = await User.findById(req.user.id).select("+password");

    // Step 3 – Purana password check karo
    const isPasswordMatch = await user.comparePassword(oldPassword);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Purana password galat hai! ❌",
      });
    }

    // Step 4 – Naya password same tو nahi purane se?
    const isSamePassword = await user.comparePassword(newPassword);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "Naya password purane se alag hona chahiye! ❌",
      });
    }

    // Step 5 – Naya password save karo
    user.password = newPassword;
    await user.save();

    // Step 6 – Token bhejo
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ============================================
// Update Profile – Name aur Email Badlo
// ============================================
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name zaroor dalo! ❌",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name },
      {
        new: true,
        runValidators: true,
      },
    );

    res.status(200).json({
      success: true,
      message: "Profile update ho gaya! ✅",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ============================================
// Profile Image Upload karo
// ============================================
const uploadProfileImage = async (req, res) => {
  try {
    // Step 1 – Image aayi ya nahi check karo
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image zaroor dalo! ❌",
      });
    }

    // Step 2 – User find karo
    const user = await User.findById(req.user.id);

    // Step 3 – Purani image hai to Cloudinary se hatao
    if (user.profileImage && user.profileImage.public_id) {
      await cloudinary.uploader.destroy(user.profileImage.public_id);
    }

    // Step 4 – Cloudinary pe upload karo (disk path se)
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "healthmate/profiles",
      width: 300,
      crop: "scale",
    });

    // Step 5 – Local file delete karo
    fs.unlinkSync(req.file.path);

    // Step 6 – DB mein image save karo
    user.profileImage = {
      public_id: result.public_id,
      url: result.secure_url,
    };

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile image upload ho gaya! ✅",
      user,
    });
  } catch (error) {
    // Error pe bhi local file delete karo
    if (req.file?.path) fs.unlinkSync(req.file.path);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ============================================
// Get Me – Current User Lo (Cookie se)
// ============================================
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const emailVerify = async (req,res) => {
const { token } = req.body;

  try {
    // Token verify karo
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // User dhundo
    const user = await User.findById(decoded.id);

    // User exist karta hai?
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Already verified?
    if (user.isVerified) {
      return res.status(400).json({ message: "Email already verified" });
    }

    // Verified mark karo
    user.isVerified = true;
    await user.save();

    res.status(200).json({ message: "Email verified successfully!" });

  } catch (error) {
    // Token expire ya galat
    res.status(400).json({ message: "Invalid or expired token" });
  }
  
}

export {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  updatePassword,
  updateProfile,
  uploadProfileImage,
  getMe,
  emailVerify,
};
