// 5. Dynamic Summary for Charts
app.get('/api/summary', (req, res) => {
    const { category, startDate, endDate, search } = req.query;
    let query = 'SELECT category, SUM(amount) as total FROM expenses WHERE 1=1';
    let params = [];

    // Apply the exact same filters as the main transaction list
    if (category && category !== 'All') { query += ' AND category = ?'; params.push(category); }
    if (startDate) { query += ' AND date >= ?'; params.push(startDate); }
    if (endDate) { query += ' AND date <= ?'; params.push(endDate); }
    if (search) { query += ' AND title LIKE ?'; params.push(`%${search}%`); }

    // If no filters are active, default to the current month 
    if (!startDate && !endDate && (!category || category === 'All') && !search) {
        const currentMonth = new Date().toISOString().slice(0, 7); 
        query += ' AND date LIKE ?';
        params.push(`${currentMonth}%`);
    }

    query += ' GROUP BY category';
    
    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const totalSpent = rows.reduce((sum, row) => sum + row.total, 0);
        res.json({ totalSpent, breakdown: rows });
    });
});