const jwt = require("jsonwebtoken");

const JWT_SECRET =
  process.env.JWT_SECRET || "paperwallet_secret";


const protect = (req, res, next) => {

  try {

    const authHeader =
      req.headers.authorization;


    if (!authHeader) {

      return res.status(401).json({
        message: "Authorization token missing"
      });

    }


    if (
      !authHeader.startsWith("Bearer ")
    ) {

      return res.status(401).json({
        message: "Invalid authorization format"
      });

    }


    const token =
      authHeader.split(" ")[1];


    if (!token) {

      return res.status(401).json({
        message: "Token missing"
      });

    }


    const decoded =
      jwt.verify(
        token,
        JWT_SECRET
      );


    console.log(
      "Authenticated User:",
      decoded
    );


    req.user = decoded;


    next();


  } catch (error) {

    console.error(
      "JWT Error:",
      error.message
    );


    return res.status(401).json({
      message: "Invalid or expired token"
    });

  }

};


const adminOnly = (
  req,
  res,
  next
) => {

  if (
    !req.user ||
    req.user.role !== "admin"
  ) {

    return res.status(403).json({
      message: "Admin access only"
    });

  }


  next();

};


module.exports = {
  protect,
  adminOnly
};