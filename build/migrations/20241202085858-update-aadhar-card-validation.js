'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                // Alter the aadharCard column
                await queryInterface.sequelize.query(`
          ALTER TABLE "Customers"
          ALTER COLUMN "aadharCard" TYPE VARCHAR(12),
          ALTER COLUMN "aadharCard" DROP NOT NULL;
        `, { transaction });
                // Add a unique constraint
                await queryInterface.sequelize.query(`
          ALTER TABLE "Customers"
          ADD CONSTRAINT "unique_aadhar_card" UNIQUE ("aadharCard");
        `, { transaction });
                console.log('Aadhar Card column migration completed successfully');
            }
            catch (error) {
                console.error('Error in Aadhar Card column migration:', error);
                throw error;
            }
        });
    },
    down: async (queryInterface, Sequelize) => {
        await queryInterface.sequelize.transaction(async (transaction) => {
            try {
                // Remove unique constraint
                await queryInterface.sequelize.query(`
          ALTER TABLE "Customers"
          DROP CONSTRAINT IF EXISTS "unique_aadhar_card";
        `, { transaction });
                // Revert column changes
                await queryInterface.sequelize.query(`
          ALTER TABLE "Customers"
          ALTER COLUMN "aadharCard" TYPE VARCHAR(255),
          ALTER COLUMN "aadharCard" SET NOT NULL;
        `, { transaction });
                console.log('Aadhar Card column rollback completed successfully');
            }
            catch (error) {
                console.error('Error in Aadhar Card column rollback:', error);
                throw error;
            }
        });
    }
};
