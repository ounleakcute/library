const jwt = require('jsonwebtoken');

const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'គ្មានសិទ្ធិ Access ទេ (No token provided)',
    });
  }

  // ធានាថាមាន JWT_SECRET
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: 'Server configuration error: missing JWT_SECRET',
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({
        success: false,
        message: 'Token មិនត្រឹមត្រូវ ឬអស់សុពលភាព!',
      });
    }

    // ពិនិត្យតួនាទី Admin (កែឈ្មោះ field តាម payload ដែលអ្នក sign ពេល login)
    const role = decoded.role || decoded.user_role;
    if (role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'ហាមឃាត់៖ សម្រាប់តែ Admin ប៉ុណ្ណោះ!',
      });
    }

    req.user = decoded;
    next();
  });
};

module.exports = verifyAdmin;