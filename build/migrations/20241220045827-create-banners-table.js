'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.createTable('Banners', {
                    banner_id: {
                        type: Sequelize.INTEGER,
                        primaryKey: true,
                        autoIncrement: true,
                        allowNull: false,
                    },
                    banner_image: {
                        type: Sequelize.ARRAY(Sequelize.STRING),
                        allowNull: true,
                        defaultValue: [],
                    },
                    title: {
                        type: Sequelize.STRING,
                        allowNull: false,
                    },
                    description: {
                        type: Sequelize.TEXT,
                        allowNull: false,
                    },
                    admin_id: {
                        type: Sequelize.INTEGER,
                        allowNull: false,
                        references: {
                            model: 'Admins',
                            key: 'admin_id',
                        },
                        onUpdate: 'CASCADE',
                        onDelete: 'CASCADE',
                    },
                    createdAt: {
                        type: Sequelize.DATE,
                        allowNull: false,
                        defaultValue: Sequelize.fn('NOW'),
                    },
                    updatedAt: {
                        type: Sequelize.DATE,
                        allowNull: false,
                        defaultValue: Sequelize.fn('NOW'),
                    },
                    deletedAt: {
                        type: Sequelize.DATE,
                        allowNull: true,
                    },
                }, { transaction });
            }
            catch (error) {
                console.error('Migration failed:', error);
                throw error;
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.dropTable('Banners', { transaction });
            }
            catch (error) {
                console.error('Rollback failed:', error);
                throw error;
            }
        });
    },
};
