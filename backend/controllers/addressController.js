const db = require("../config/db");

// ─── Add Address ──────────────────────────────────────────────────────────────

const addAddress = async (req, res) => {

    try {

        const userId = req.user.id;

        const {
            full_name,
            phone,
            address_line1,
            address_line2,
            city,
            state,
            pincode,
            country = "India",
            address_type = "home",
            is_default = false
        } = req.body;

        // Max 5 addresses per user
        const [count] = await db.query(
            `SELECT COUNT(*) AS total FROM addresses WHERE user_id = ?`,
            [userId]
        );

        if (count[0].total >= 5) {
            return res.status(400).json({
                success: false,
                message: "Maximum 5 addresses allowed"
            });
        }

        // If setting as default, unset others
        if (is_default) {
            await db.query(
                `UPDATE addresses SET is_default = false WHERE user_id = ?`,
                [userId]
            );
        }

        // If first address, auto set as default
        const isFirstAddress = count[0].total === 0;

        const [result] = await db.query(
            `INSERT INTO addresses
             (user_id, full_name, phone, address_line1, address_line2,
              city, state, pincode, country, address_type, is_default)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                full_name,
                phone,
                address_line1,
                address_line2 || null,
                city,
                state,
                pincode,
                country,
                address_type,
                is_default || isFirstAddress
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Address added successfully",
            addressId: result.insertId
        });

    } catch (error) {

        console.error("❌ addAddress Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Get All Addresses ────────────────────────────────────────────────────────

const getAddresses = async (req, res) => {

    try {

        const userId = req.user.id;

        const [addresses] = await db.query(
            `SELECT * FROM addresses
             WHERE user_id = ?
             ORDER BY is_default DESC, created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            count: addresses.length,
            data: addresses
        });

    } catch (error) {

        console.error("❌ getAddresses Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Get Single Address ───────────────────────────────────────────────────────

const getAddressById = async (req, res) => {

    try {

        const userId = req.user.id;
        const { id } = req.params;

        const [addresses] = await db.query(
            `SELECT * FROM addresses WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        if (addresses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: addresses[0]
        });

    } catch (error) {

        console.error("❌ getAddressById Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Update Address ───────────────────────────────────────────────────────────

const updateAddress = async (req, res) => {

    try {

        const userId = req.user.id;
        const { id } = req.params;

        const [addresses] = await db.query(
            `SELECT id FROM addresses WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        if (addresses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        const {
            full_name,
            phone,
            address_line1,
            address_line2,
            city,
            state,
            pincode,
            country = "India",
            address_type = "home",
            is_default = false
        } = req.body;

        if (is_default) {
            await db.query(
                `UPDATE addresses SET is_default = false WHERE user_id = ?`,
                [userId]
            );
        }

        await db.query(
            `UPDATE addresses
             SET full_name=?, phone=?, address_line1=?, address_line2=?,
                 city=?, state=?, pincode=?, country=?, address_type=?, is_default=?
             WHERE id = ? AND user_id = ?`,
            [
                full_name, phone, address_line1, address_line2 || null,
                city, state, pincode, country, address_type, is_default,
                id, userId
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Address updated successfully"
        });

    } catch (error) {

        console.error("❌ updateAddress Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Set Default Address ──────────────────────────────────────────────────────

const setDefaultAddress = async (req, res) => {

    try {

        const userId = req.user.id;
        const { id } = req.params;

        const [addresses] = await db.query(
            `SELECT id FROM addresses WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        if (addresses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        // Unset all defaults
        await db.query(
            `UPDATE addresses SET is_default = false WHERE user_id = ?`,
            [userId]
        );

        // Set new default
        await db.query(
            `UPDATE addresses SET is_default = true WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        return res.status(200).json({
            success: true,
            message: "Default address updated"
        });

    } catch (error) {

        console.error("❌ setDefaultAddress Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Delete Address ───────────────────────────────────────────────────────────

const deleteAddress = async (req, res) => {

    try {

        const userId = req.user.id;
        const { id } = req.params;

        const [addresses] = await db.query(
            `SELECT id, is_default FROM addresses WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        if (addresses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        await db.query(
            `DELETE FROM addresses WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        // If deleted address was default, set next one as default
        if (addresses[0].is_default) {
            await db.query(
                `UPDATE addresses SET is_default = true
                 WHERE user_id = ? LIMIT 1`,
                [userId]
            );
        }

        return res.status(200).json({
            success: true,
            message: "Address deleted successfully"
        });

    } catch (error) {

        console.error("❌ deleteAddress Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


module.exports = {
    addAddress,
    getAddresses,
    getAddressById,
    updateAddress,
    setDefaultAddress,
    deleteAddress
};
