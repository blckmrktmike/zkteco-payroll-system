/*
  Warnings:

  - You are about to drop the `EmployeeGroup` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `groupId` on the `Employee` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "EmployeeGroup_name_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "EmployeeGroup";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Employee" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeNo" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "middleName" TEXT,
    "departmentId" TEXT,
    "position" TEXT,
    "dateHired" DATETIME NOT NULL,
    "basicSalary" DECIMAL NOT NULL,
    "userId" TEXT,
    "deviceUserId" TEXT,
    "cardNo" TEXT,
    "pin" TEXT,
    "photo" TEXT,
    "birthDate" DATETIME,
    "sex" TEXT,
    "civilStatus" TEXT,
    "address" TEXT,
    "contactNumber" TEXT,
    "employmentType" TEXT NOT NULL DEFAULT 'REGULAR',
    "shiftStart" TEXT DEFAULT '08:00',
    "shiftEnd" TEXT DEFAULT '17:00',
    "companyId" TEXT,
    "workScheduleId" TEXT,
    "payrollProfileId" TEXT,
    "overtimeProfileId" TEXT,
    "leaveCredits" TEXT,
    "rateType" TEXT NOT NULL DEFAULT 'MONTHLY',
    "allowance" DECIMAL NOT NULL DEFAULT 0,
    "sssNo" TEXT,
    "philHealthNo" TEXT,
    "pagIbigNo" TEXT,
    "tinNo" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Employee_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Employee_workScheduleId_fkey" FOREIGN KEY ("workScheduleId") REFERENCES "WorkSchedule" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Employee_payrollProfileId_fkey" FOREIGN KEY ("payrollProfileId") REFERENCES "PayrollProfile" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Employee_overtimeProfileId_fkey" FOREIGN KEY ("overtimeProfileId") REFERENCES "OvertimeProfile" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Employee_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Employee_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Employee" ("address", "allowance", "basicSalary", "birthDate", "cardNo", "civilStatus", "companyId", "contactNumber", "createdAt", "dateHired", "departmentId", "deviceUserId", "employeeNo", "employmentType", "firstName", "id", "lastName", "leaveCredits", "middleName", "overtimeProfileId", "pagIbigNo", "payrollProfileId", "philHealthNo", "photo", "pin", "position", "rateType", "sex", "shiftEnd", "shiftStart", "sssNo", "tinNo", "updatedAt", "userId", "workScheduleId") SELECT "address", "allowance", "basicSalary", "birthDate", "cardNo", "civilStatus", "companyId", "contactNumber", "createdAt", "dateHired", "departmentId", "deviceUserId", "employeeNo", "employmentType", "firstName", "id", "lastName", "leaveCredits", "middleName", "overtimeProfileId", "pagIbigNo", "payrollProfileId", "philHealthNo", "photo", "pin", "position", "rateType", "sex", "shiftEnd", "shiftStart", "sssNo", "tinNo", "updatedAt", "userId", "workScheduleId" FROM "Employee";
DROP TABLE "Employee";
ALTER TABLE "new_Employee" RENAME TO "Employee";
CREATE UNIQUE INDEX "Employee_employeeNo_key" ON "Employee"("employeeNo");
CREATE UNIQUE INDEX "Employee_userId_key" ON "Employee"("userId");
CREATE UNIQUE INDEX "Employee_deviceUserId_key" ON "Employee"("deviceUserId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
