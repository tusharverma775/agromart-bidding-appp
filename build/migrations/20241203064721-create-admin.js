'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.createTable("Admins", {
                    admin_id: {
                        type: Sequelize.INTEGER,
                        primaryKey: true,
                        autoIncrement: true,
                        allowNull: false,
                    },
                    firstName: {
                        type: Sequelize.STRING,
                        allowNull: true,
                    },
                    lastName: {
                        type: Sequelize.STRING,
                        allowNull: true,
                    },
                    email: {
                        type: Sequelize.STRING,
                        allowNull: false,
                        unique: true,
                        validate: {
                            isEmail: true,
                        },
                    },
                    otp: {
                        type: Sequelize.STRING,
                        allowNull: true,
                    },
                    password: {
                        type: Sequelize.STRING,
                        allowNull: true,
                    },
                    token: {
                        type: Sequelize.STRING,
                        allowNull: true,
                    },
                    role: {
                        type: Sequelize.ARRAY(Sequelize.INTEGER),
                        allowNull: false,
                        defaultValue: [],
                        validate: {
                            isIn: {
                                args: [[0, 1]],
                                msg: "Role must be one of [0, 1]",
                            },
                        },
                    },
                    isInvitationSent: {
                        type: Sequelize.BOOLEAN,
                        allowNull: true,
                        defaultValue: false,
                    },
                    isInvitationAccepted: {
                        type: Sequelize.BOOLEAN,
                        allowNull: true,
                        defaultValue: false,
                    },
                    isProfileUpdated: {
                        type: Sequelize.BOOLEAN,
                        allowNull: false,
                        defaultValue: false,
                    },
                    username: {
                        type: Sequelize.STRING,
                        allowNull: true,
                    },
                    assignedFeatures: {
                        type: Sequelize.ARRAY(Sequelize.STRING),
                        allowNull: true,
                        defaultValue: [],
                    },
                    createdAt: {
                        type: Sequelize.DATE,
                        allowNull: false,
                        defaultValue: Sequelize.fn("NOW"),
                    },
                    updatedAt: {
                        type: Sequelize.DATE,
                        allowNull: false,
                        defaultValue: Sequelize.fn("NOW"),
                    },
                    deletedAt: {
                        type: Sequelize.DATE,
                        allowNull: true,
                    },
                }, { transaction });
            }
            catch (error) {
                console.error("Migration failed:", error);
                throw error; // Rollback transaction if anything fails
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                await queryInterface.dropTable("Admins", { transaction });
            }
            catch (error) {
                console.error("Rollback failed:", error);
                throw error;
            }
        });
    },
};
