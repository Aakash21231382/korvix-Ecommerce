const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { addressValidation } = require("../middleware/addressValidation");
const { addAddress, getAddresses, getAddressById, updateAddress, setDefaultAddress, deleteAddress } = require("../controllers/addressController");

router.post("/", protect, addressValidation, addAddress);
router.get("/", protect, getAddresses);
router.get("/:id", protect, getAddressById);
router.put("/:id", protect, addressValidation, updateAddress);
router.patch("/:id/default", protect, setDefaultAddress);
router.delete("/:id", protect, deleteAddress);

module.exports = router;
