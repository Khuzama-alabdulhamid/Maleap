import apiClient from './client';

export const fetchExpenses = async (month) => {
  const response = await apiClient.get('/api/expenses/', {
    params: { month }
  });
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchIncome = async (month) => {
  const response = await apiClient.get('/api/expenses/income/', {
    params: { month }
  });
return response.data?.salary != null 
  ? response.data.salary.toString() 
  : '';};
export const saveIncome = async ({ salary, month, otherIncome = 0 }) => {
    if (!month) throw new Error('الشهر غير صالح');
  await apiClient.put('/api/expenses/income/', {
    salary,
    other_income: otherIncome,
    month,
  });
};

export const createExpense = async ({ categoryInput, categoryTypeInput, amount, month }) => {
  await apiClient.post('/api/expenses/', {
    category_input: categoryInput,
    category_type_input: categoryTypeInput,
    amount,
    month,
  });
};

export const updateExpense = async ({ id, categoryInput, categoryTypeInput, amount, month }) => {
  await apiClient.put(`/api/expenses/${id}/`, {
    category_input: categoryInput,
    category_type_input: categoryTypeInput,
    amount,
    month,
  });
};

export const deleteExpense = async (id) => {
  await apiClient.delete(`/api/expenses/${id}/`);
};
