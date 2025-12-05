import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import BudgetForm from "./BudgetForm";
import BudgetFilters from "./BudgetFilters";
import { formatDate } from "../../utils/formatDate";

const BudgetList = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState([]);
  const [filteredBudgets, setFilteredBudgets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [filters, setFilters] = useState({
    category: "",
    name: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setBudgets([
      {
        _id: "1",
        name: "Monthly Budget",
        amount: 5000,
        category: "Family",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
      },
      {
        _id: "2",
        name: "Food Budget",
        amount: 2000,
        category: "Groceries",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-01-31"),
      },
    ]);
    setFilteredBudgets(budgets);
    setLoading(false);
  }, []);

  useEffect(() => {
    let filtered = [...budgets];

    if (filters.category) {
      filtered = filtered.filter((b) => b.category === filters.category);
    }
    if (filters.name) {
      filtered = filtered.filter((b) =>
        b.name.toLowerCase().includes(filters.name.toLowerCase())
      );
    }

    setFilteredBudgets(filtered);
  }, [filters, budgets]);

  const handleAdd = () => {
    setEditingBudget(null);
    setShowForm(true);
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this budget?")) {
      setBudgets(budgets.filter((b) => b._id !== id));
    }
  };

  const handleSave = (budgetData) => {
    if (editingBudget) {
      // TODO: Update via API
      setBudgets(
        budgets.map((b) =>
          b._id === editingBudget._id ? { ...budgetData, _id: b._id } : b
        )
      );
    } else {
      // TODO: Create via API
      setBudgets([...budgets, { ...budgetData, _id: Date.now().toString() }]);
    }
    setShowForm(false);
    setEditingBudget(null);
  };

  const categories = [
    ...new Set(budgets.map((b) => b.category).filter(Boolean)),
  ];

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <button onClick={() => navigate("/dashboard")} className="btn-back">
            ← Back to Dashboard
          </button>
          <h1>Budgets</h1>
        </div>
        <div className="header-actions">
          <span>{user?.name}</span>
          <button onClick={logout} className="btn-secondary">
            Logout
          </button>
        </div>
      </header>

      <div className="page-content">
        <div className="page-actions">
          <button onClick={handleAdd} className="btn-primary">
            + Add Budget
          </button>
        </div>

        <BudgetFilters
          filters={filters}
          setFilters={setFilters}
          categories={categories}
        />

        {showForm && (
          <BudgetForm
            budget={editingBudget}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingBudget(null);
            }}
            categories={categories}
          />
        )}

        {loading ? (
          <p>Loading budgets...</p>
        ) : filteredBudgets.length === 0 ? (
          <p className="empty-state">No budgets found.</p>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Amount</th>
                  <th>Category</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBudgets.map((budget) => (
                  <tr key={budget._id}>
                    <td>{budget.name}</td>
                    <td>${budget.amount}</td>
                    <td>
                      <span className="category-badge">{budget.category}</span>
                    </td>
                    <td>{formatDate(budget.startDate)}</td>
                    <td>{formatDate(budget.endDate)}</td>
                    <td>
                      <button
                        onClick={() => handleEdit(budget)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(budget._id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetList;
