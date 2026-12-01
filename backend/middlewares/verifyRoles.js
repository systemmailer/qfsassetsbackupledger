const verifyRoles = (...allowedRoles) => {
    return (req, res, next) => {

        const rolesArray = [...allowedRoles];
        // console.log('rolesArray:', rolesArray);
        const reqRoles = Array.isArray(req.roles) ? req.roles : [req.roles];
        const result = rolesArray.some((role) => reqRoles.includes(role));
        // console.log('result:', result);
        // console.log(allowedRoles)
        // console.log(req.roles)
        if (!result) {
            return res.sendStatus(403); // Forbidden
        }

        next();
    };
};

module.exports = verifyRoles;
