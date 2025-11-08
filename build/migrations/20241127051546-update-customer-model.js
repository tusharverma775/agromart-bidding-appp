'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.addColumn('Customers', 'role', {
            type: Sequelize.ARRAY(Sequelize.INTEGER),
            allowNull: false,
            defaultValue: [],
            validate: {
                isIn: {
                    args: [[1, 2, 3, 4]],
                    msg: 'Role must be one of [1, 2, 3, 4]',
                },
            },
        });
        await queryInterface.changeColumn('Customers', 'first_name', {
            type: Sequelize.STRING,
            allowNull: true,
        });
        await queryInterface.changeColumn('Customers', 'last_name', {
            type: Sequelize.STRING,
            allowNull: true,
        });
        await queryInterface.changeColumn('Customers', 'gender', {
            type: Sequelize.ENUM('Male', 'Female', 'Other'),
            allowNull: true,
        });
        await queryInterface.changeColumn('Customers', 'city', {
            type: Sequelize.STRING,
            allowNull: true,
        });
        await queryInterface.changeColumn('Customers', 'state', {
            type: Sequelize.STRING,
            allowNull: true,
        });
        await queryInterface.changeColumn('Customers', 'pin', {
            type: Sequelize.STRING,
            allowNull: true,
        });
        await queryInterface.changeColumn('Customers', 'email', {
            type: Sequelize.STRING,
            allowNull: true,
            unique: true,
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.removeColumn('Customers', 'role');
        await queryInterface.changeColumn('Customers', 'first_name', {
            type: Sequelize.STRING,
            allowNull: false,
        });
        await queryInterface.changeColumn('Customers', 'last_name', {
            type: Sequelize.STRING,
            allowNull: false,
        });
        await queryInterface.changeColumn('Customers', 'gender', {
            type: Sequelize.ENUM('Male', 'Female', 'Other'),
            allowNull: false,
        });
        await queryInterface.changeColumn('Customers', 'city', {
            type: Sequelize.STRING,
            allowNull: false,
        });
        await queryInterface.changeColumn('Customers', 'state', {
            type: Sequelize.STRING,
            allowNull: false,
        });
        await queryInterface.changeColumn('Customers', 'pin', {
            type: Sequelize.STRING,
            allowNull: false,
        });
        await queryInterface.changeColumn('Customers', 'email', {
            type: Sequelize.STRING,
            allowNull: false,
            unique: true,
        });
    },
};
