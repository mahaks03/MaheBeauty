const User = require("../Model/User");

const getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate("wishlist");

        res.status(200).json({
            success: true,
            wishlist: user.wishlist
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const toggleWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const productId = req.params.id;

        const alreadyAdded = user.wishlist.some(
            (id) => id.toString() === productId
        );

        if (alreadyAdded) {
            user.wishlist = user.wishlist.filter(
                (id) => id.toString() !== productId
            );
        } else {
            user.wishlist.push(productId);
        }

        await user.save();

        res.status(200).json({
            success: true,
            added: !alreadyAdded,
            wishlist: user.wishlist
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getWishlist, toggleWishlist };