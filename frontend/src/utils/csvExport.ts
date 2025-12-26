/**
 * Exports an array of objects to a CSV file.
 * @param data Array of objects to export
 * @param filename Name of the file (without extension)
 */
export const exportToCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) {
        alert("No data to export");
        return;
    }

    // specific handling for different data types
    const flatData = data.map(row => {
        const flatRow: any = {};

        // Custom flattening logic based on known structures
        if (row.employee && typeof row.employee === 'object') {
            flatRow['Employee Name'] = `${row.employee.firstName} ${row.employee.lastName}`;
            flatRow['Department'] = row.employee.department?.name || '';
        }

        // Add other keys
        Object.keys(row).forEach(key => {
            if (key !== 'employee' && typeof row[key] !== 'object') {
                flatRow[key] = row[key];
            }
        });

        // Special handling for Mock Attendance Data (Attendance.tsx)
        if (row.date && row.status) {
            // For the mock objects in Attendance.tsx
            return row;
        }

        return flatRow;
    });

    const headers = Object.keys(flatData[0]);
    const csvContent = [
        headers.join(','),
        ...flatData.map(row => headers.map(header => {
            const val = row[header] ?? '';
            return `"${String(val).replace(/"/g, '""')}"`; // Escape quotes
        }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};
