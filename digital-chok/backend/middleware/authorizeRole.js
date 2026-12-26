const authorizeRole = (...allowedRoles) => (req, res, next) => {
    const userRole = String(req.user?.role || "").trim().toLowerCase();

    const permittedRoles = allowedRoles.map((role) =>
        String(role).trim().toLowerCase()
    );

    if (!userRole || !permittedRoles.includes(userRole)) {
        return res.status(403).json({
            success: false,
            message: "You are not authorized to access this resource",
        });
    }

    next();
};

module.exports = authorizeRole;