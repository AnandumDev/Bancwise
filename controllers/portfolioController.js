const Portfolio = require('../models/Portfolio');
const Fund = require('../models/Fund');
const FundLatestNav = require('../models/FundLatestNav');

exports.addFundToPortfolio = async (req, res) => {
    const { schemeCode, units } = req.body;
    const userId = req.user.id;

    const fund = await Fund.findOne({ schemeCode });
    if (!fund) return res.status(400).json({ success: false, message: 'Invalid schemeCode' });

    const latestNav = await FundLatestNav.findOne({ schemeCode });
    if (!latestNav) return res.status(400).json({ message: 'NAV data not available' });

    const portfolioEntry = new Portfolio({
        userId,
        schemeCode,
        units,
        purchaseDate: new Date(),
        createdAt: new Date()
    });

    await portfolioEntry.save();

    res.json({
        success: true,
        message: 'Fund added to portfolio successfully',
        portfolio: {
            id: portfolioEntry._id,
            schemeCode,
            schemeName: fund.schemeName,
            units,
            addedAt: portfolioEntry.createdAt
        }
    });
};
