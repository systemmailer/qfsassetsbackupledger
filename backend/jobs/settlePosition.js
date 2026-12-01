const cron = require('node-cron');
const { settlePosition } = require('../services/positionService');

cron.schedule('*/10 * * * *', async () => {
    console.log('Checking for expired position trades...');
  try{
    await settlePosition();
  } catch (error) {
    console.error('Error in settlePosition job:', error);
  }
});
