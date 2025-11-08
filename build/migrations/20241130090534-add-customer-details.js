'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            await queryInterface.addColumn('Customers', 'gst', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'bankAccountNumber', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'ifscCode', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'bankBranch', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'bankName', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'pinCode', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'taluka', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'district', {
                type: Sequelize.STRING,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'address', {
                type: Sequelize.TEXT,
                allowNull: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'aadharCard', {
                type: Sequelize.STRING,
                allowNull: true,
                unique: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'panNumber', {
                type: Sequelize.STRING,
                allowNull: true,
                unique: true
            }, { transaction });
            await queryInterface.addColumn('Customers', 'preferredProducts', {
                type: Sequelize.ARRAY(Sequelize.STRING),
                allowNull: true,
                defaultValue: []
            }, { transaction });
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            await queryInterface.removeColumn('Customers', 'gst', { transaction });
            await queryInterface.removeColumn('Customers', 'bankAccountNumber', { transaction });
            await queryInterface.removeColumn('Customers', 'ifscCode', { transaction });
            await queryInterface.removeColumn('Customers', 'bankBranch', { transaction });
            await queryInterface.removeColumn('Customers', 'bankName', { transaction });
            await queryInterface.removeColumn('Customers', 'pinCode', { transaction });
            await queryInterface.removeColumn('Customers', 'taluka', { transaction });
            await queryInterface.removeColumn('Customers', 'district', { transaction });
            await queryInterface.removeColumn('Customers', 'address', { transaction });
            await queryInterface.removeColumn('Customers', 'aadharCard', { transaction });
            await queryInterface.removeColumn('Customers', 'panNumber', { transaction });
            await queryInterface.removeColumn('Customers', 'preferredProducts', { transaction });
        });
    }
};
