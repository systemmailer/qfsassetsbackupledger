const Client = require('../models/Client');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const emailService = require('./emailService');
const userService = require('./userService');
const inAppMessageService = require('./inAppMessageService');
const InAppMessage = require('../models/InAppMessage');

const getAllClients = async(data) => {
    let page = parseInt(data.page) || 1;
    let limit = parseInt(data.limit) || 10;
    let skip = (page - 1) * limit
    try {
        const clients = await Client.find().sort({createdAt: -1}).populate('transactions').populate('plan').skip(skip).limit(limit).exec();
        const count = await Client.countDocuments();
        if(!clients) return {error: 'No clients found'}
        return {clients, page, count, totalPage: Math.ceil(count / limit)};
    } catch (err) {
        return {error: err.message}
    }
};

const createNewClient = async (data) => {
    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(data.password, 10);

        // Generate referral code for the new client
        const referralCode = await userService.generateReferralCode();

        // Initialize referrer as null
        let referrer = null;

        // If the client provided a referral code, check if the referrer exists
        if (data.referralCode) {
            referrer = await Client.findOne({ referralCode: data.referralCode }).exec();

            // If the referrer does not exist, return an error
            if (!referrer) {
                return { error: 'Referral code not found' };
            }
        }

        // Create the new client
        const newClient = await Client.create({
            firstname: data.firstname,
            lastname: data.lastname,
            username: data.username,
            phone: data.phone,
            email: data.email,
            address: data.address,
            country: data.country,
            referralCode: referralCode,
            referrer: referrer ? referrer._id : null, // Store referrer ID if available
            password: hashedPassword,
            isVerified: data.isVerified || false,
            searchString: `${data.firstname} ${data.lastname} ${data.email} ${data.phone} ${data.username}`,
        });

        // If there is a referrer, process the referral bonus
        if (referrer) {
            const bonusAmount = 50;
        
            // Update bonus and balance
            referrer.bonus = (referrer.bonus || 0) + bonusAmount;
            referrer.balance += bonusAmount;
        
            // Create a transaction record for the bonus
            // referrer.transactions.push({
            //     amount: bonusAmount,
            //     type: 'Bonus',
            //     status: 'completed',
            //     description: `Bonus for referral of ${newClient.username}`
            // });
        
            // console.log(referrer.transactions);
            // console.log(referrer._id)
            await inAppMessageService.sendBonusMessage(referrer._id, bonusAmount);
    
            // console.log('message sent')
            // Save the updated referrer data
            await referrer.save();
        }        

        // Send the welcome email to the new client
        const res = await emailService.sendWelcomeMessage(newClient.email, newClient.username);

        return newClient; // Return the newly created client
    } catch (err) {
        return { error: err.message }; // Return error message if something fails
    }
};



const updateClient = async(id, data) => {
    try {
        const client = await Client.findOne({_id: id}).exec()
        if(!client) return {error: 'Client not found'}
        if(data.firstname) client.firstname = data.firstname
        if(data.lastname) client.lastname = data.lastname
        if(data.email) client.email = data.email
        if(data.phone) client.phone = data.phone
        if(data.username) client.username = data.username
        if(data.address) client.address = data.address
        if(data.country) client.country = data.country
        
        const result = await client.save()
        return result
    } catch (err) {
        // console.log(err)
        return {error: err.message};
    }
};

const deleteClient = async(id) => {
    try {
        const client = await Client.findOne({_id: id}).exec()
        if(!client) return {error: 'Client not found'}
        const result = await client.deleteOne()
        return result
    } catch (err) {
        return {error: err.message};
    }
};

const getClient = async(id) => {
    try {
        const client = await Client.findOne({_id: id}).populate('transactions').populate('plan').exec()
        if(!client) return {error: 'Client not found'}
        return client
    } catch (err) {
        return {error: err.message};
    }
};

const clientExists = async(username) => {
    try {
        const client = await Client.findOne({username: username}).exec()
        return client
    } catch (err) {
        return {error: err.message};
    }
};

const verifyClient = async(id) => {
    try{
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.isVerified = true;
        await client.save();
        return client;

    } catch (e) {
        return {error: e.message}
    }
}

const unverifyClient = async(id) => {
    try{
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.isVerified = false;
        await client.save();
        return client;

    } catch (e) {
        return {error: e.message}
    }
}

const searchClients = async (query) => {
    try {
        if (!query) {
            return { error: "Search query is required" };
        }

        // Perform case-insensitive search using searchString
        const sanitized = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const users = await Client.find({
            searchString: { $regex: sanitized, $options: "i" }
        }).limit(10);

        return users;
    } catch (e) {
        return { error: e.message };
    }
};

const totalUserBalance = async () => {
    try {
        const totalBalance = await Client.aggregate([
            {
                $group: {
                    _id: null,
                    totalBalance: { $sum: "$balance" }
                }
            }
        ]);

        return totalBalance.length > 0 ? totalBalance[0].totalBalance : 0;
    } catch (error) {
        throw new Error(error.message);
    }
};

const onMaintenanceAlert = async (id, data) => {
    try {
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.maintenanceAlert = true
        client.maintenanceAlertMessage = data.message
        await client.save()
        // console.log(client)
        const mceMessage = await InAppMessage.create({
            sender: data.sender,
            receiver: client._id,
            message: data.message,
            subject: 'Maintenance Alert'
        });
        return mceMessage
    } catch (e) {
        return {error: e.message}
    }
}

const offMaintenanceAlert = async (id) => {
    try {
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.maintenanceAlert = false
        await client.save()
        return client
    } catch (e) {
        return {error: e.message}
    }
}

const onSecurityAlert = async (id, data) => {
    try {
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.securityAlert = true
        client.securityAlertMessage = data.message
        await client.save()
        const secMessage = await InAppMessage.create({
            sender: data.sender,
            receiver: client._id,
            message: data.message,
            subject: 'Security Alert'
        });
        return secMessage

    } catch (e) {
        return {error: e.message}
    }
}

const offSecurityAlert = async (id) => {
    try {
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.securityAlert = false
        await client.save()
        return client
    } catch (e) {
        return {error: e.message}
    }
}

const onPlanUpgradeAlert = async (id, data) => {
    try {
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.planUpgradeAlert = true
        client.planUpgradeAlertMessage = data.message
        await client.save()
        const planMessage = await InAppMessage.create({
            sender: data.sender,
            receiver: client._id,
            message: data.message,
            subject: 'Plan Upgrade Alert'
        });
        return planMessage

    } catch (e) {
        return {error: e.message}
    }
}

const offPlanUpgradeAlert = async (id) => {
    try {
        const client = await Client.findOne({_id: id}).exec();
        if(!client) return {error: "Client not found"};
        client.planUpgradeAlert = false
        await client.save()
        return client
    } catch (e) {
        return {error: e.message}
    }
}
module.exports = {
    getAllClients,
    createNewClient,
    updateClient,
    deleteClient,
    getClient,
    clientExists,
    verifyClient,
    unverifyClient,
    searchClients,
    onMaintenanceAlert,
    offMaintenanceAlert,
    onSecurityAlert,
    offSecurityAlert,
    onPlanUpgradeAlert,
    offPlanUpgradeAlert
}