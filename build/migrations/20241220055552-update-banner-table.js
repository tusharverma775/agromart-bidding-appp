'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                // Remove `banner_image` array column
                await queryInterface.removeColumn('Banners', 'banner_image', { transaction });
                // Add `banner_image` string column
                await queryInterface.addColumn('Banners', 'banner_image', {
                    type: Sequelize.STRING,
                    allowNull: false, // Each banner must have an image
                }, { transaction });
                // Ensure `title` and `description` are not nullable
                await queryInterface.changeColumn('Banners', 'title', {
                    type: Sequelize.STRING,
                    allowNull: false,
                }, { transaction });
                await queryInterface.changeColumn('Banners', 'description', {
                    type: Sequelize.TEXT,
                    allowNull: false,
                }, { transaction });
            }
            catch (error) {
                console.error('Error updating banner table:', error);
                throw error;
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                // Remove `banner_image` string column
                await queryInterface.removeColumn('Banners', 'banner_image', { transaction });
                // Restore `banner_image` as an array column
                await queryInterface.addColumn('Banners', 'banner_image', {
                    type: Sequelize.ARRAY(Sequelize.STRING),
                    allowNull: true,
                    defaultValue: [],
                }, { transaction });
                // Roll back `title` and `description` to allow null values
                await queryInterface.changeColumn('Banners', 'title', {
                    type: Sequelize.STRING,
                    allowNull: true,
                }, { transaction });
                await queryInterface.changeColumn('Banners', 'description', {
                    type: Sequelize.TEXT,
                    allowNull: true,
                }, { transaction });
            }
            catch (error) {
                console.error('Error rolling back banner table changes:', error);
                throw error;
            }
        });
    },
};
