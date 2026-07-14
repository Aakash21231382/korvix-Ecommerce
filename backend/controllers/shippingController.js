const db = require("../config/db");

// ─── Get Shipment by Order ────────────────────────────────────────────────────
const getShipment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { orderId } = req.params;

        // Verify order belongs to user
        const [orders] = await db.query(
            `SELECT id FROM orders WHERE id = ? AND user_id = ?`,
            [orderId, userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        const [shipment] = await db.query(
            `SELECT * FROM shipments WHERE order_id = ?`,
            [orderId]
        );

        if (shipment.length === 0) {
            return res.status(404).json({ success: false, message: "Shipment not found" });
        }

        const [history] = await db.query(
            `SELECT * FROM tracking_history WHERE order_id = ? ORDER BY created_at ASC`,
            [orderId]
        );

        return res.status(200).json({
            success: true,
            data: { ...shipment[0], tracking: history }
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Update Shipment (Admin) ──────────────────────────────────────────────────
const updateShipment = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { tracking_number, courier, status, estimated_delivery, location, message } = req.body;

        const [shipments] = await db.query(
            `SELECT id FROM shipments WHERE order_id = ?`, [orderId]
        );

        if (shipments.length === 0) {
            await db.query(
                `INSERT INTO shipments (order_id, tracking_number, courier, status, estimated_delivery)
                 VALUES (?, ?, ?, ?, ?)`,
                [orderId, tracking_number, courier, status || "pending", estimated_delivery || null]
            );
        } else {
            await db.query(
                `UPDATE shipments
                 SET tracking_number=?, courier=?, status=?, estimated_delivery=?,
                     delivered_at = IF(? = 'delivered', NOW(), delivered_at)
                 WHERE order_id=?`,
                [tracking_number, courier, status, estimated_delivery, status, orderId]
            );
        }

        // Add tracking history
        await db.query(
            `INSERT INTO tracking_history (order_id, status, message, location)
             VALUES (?, ?, ?, ?)`,
            [orderId, status, message || null, location || null]
        );

        // Update order status
        const statusMap = {
            picked: "confirmed",
            in_transit: "shipped",
            out_for_delivery: "shipped",
            delivered: "delivered"
        };

        if (statusMap[status]) {
            await db.query(
                `UPDATE orders SET order_status = ? WHERE id = ?`,
                [statusMap[status], orderId]
            );
        }

        // Notify user
        const [orders] = await db.query(`SELECT user_id FROM orders WHERE id = ?`, [orderId]);
        if (orders.length > 0) {
            await db.query(
                `INSERT INTO notifications (user_id, title, message, type, data)
                 VALUES (?, ?, ?, 'order', ?)`,
                [
                    orders[0].user_id,
                    `Order Update`,
                    message || `Your order #${orderId} status: ${status}`,
                    JSON.stringify({ order_id: orderId })
                ]
            );
        }

        return res.status(200).json({ success: true, message: "Shipment updated" });

    } catch (error) {
        console.error("❌ updateShipment Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Check Pincode Serviceability ─────────────────────────────────────────────
const checkPincode = async (req, res) => {
    try {
        const { pincode } = req.params;

        const [result] = await db.query(
            `SELECT * FROM pincodes WHERE pincode = ?`, [pincode]
        );

        if (result.length === 0) {
            return res.status(200).json({
                success: true,
                serviceable: false,
                message: "Delivery not available at this pincode"
            });
        }

        return res.status(200).json({
            success: true,
            serviceable: result[0].is_serviceable,
            city: result[0].city,
            state: result[0].state,
            delivery_days: result[0].delivery_days,
            message: result[0].is_serviceable
                ? `Delivery available in ${result[0].delivery_days} days`
                : "Delivery not available at this pincode"
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { getShipment, updateShipment, checkPincode };
