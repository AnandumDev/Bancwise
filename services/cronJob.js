const cron = require('node-cron');
const axios = require('axios');
const FundLatestNav = require('../models/FundLatestNav');
const FundNavHistory = require('../models/FundNavHistory');
const Portfolio = require('../models/Portfolio');

const fetchLatestNAV = async (schemeCode) => {
    const res = await axios.get(`https://api.mfapi.in/mf/${schemeCode}/latest`);
    return res.data.data.nav;
};

exports.startNavUpdateJob = () => {
    cron.schedule('0 0 * * *', async () => {
        console.log('Running NAV update job');

        const schemeCodes = await Portfolio.distinct('schemeCode');

        for (const schemeCode of schemeCodes) {
            try {
                const nav = await fetchLatestNAV(schemeCode);

                await FundLatestNav.findOneAndUpdate(
                    { schemeCode },
                    { nav, date: new Date().toLocaleDateString('en-IN'), updatedAt: new Date() },
                    { upsert: true }
                );

                const navHistoryEntry = new FundNavHistory({
                    schemeCode,
                    nav,
                    date: new Date().toLocaleDateString('en-IN'),
                    createdAt: new Date()
                });
                await navHistoryEntry.save();

                console.log(`Updated NAV for ${schemeCode}`);
            } catch (error) {
                console.error(`Failed to update NAV for ${schemeCode}:`, error.message);
                // Implement exponential backoff or alert here
            }
        }

        console.log('NAV update job finished');
    });
};
