
// Ucitavanje sacuvanih transakcija
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Ucitavanje budzeta za svaki mjesec
let monthlyBudgets = JSON.parse(localStorage.getItem("monthlyBudgets")) || {};

let editingTransaction = null;


// Elementi iz HTML-a
const balanceElement = document.getElementById("balance");
const totalIncomeElement = document.getElementById("totalIncome");
const totalExpensesElement = document.getElementById("totalExpenses");
const transactionCountElement = document.getElementById("transactionCount");

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");

const addButton = document.getElementById("addButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formTitle = document.getElementById("formTitle");

const transactionsList = document.getElementById("transactionsList");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const sortTransactions = document.getElementById("sortTransactions");
const clearButton = document.getElementById("clearButton");


// Elementi za Monthly Overview
const monthPicker = document.getElementById("monthPicker");

const monthlyIncomeElement = document.getElementById("monthlyIncome");
const monthlyExpensesElement = document.getElementById("monthlyExpenses");
const monthlyBalanceElement = document.getElementById("monthlyBalance");

const incomeChartValue = document.getElementById("incomeChartValue");
const expensesChartValue = document.getElementById("expensesChartValue");

const incomeBar = document.getElementById("incomeBar");
const expensesBar = document.getElementById("expensesBar");


// Elementi za Category Breakdown
const categoryBreakdown = document.getElementById("categoryBreakdown");


// Elementi za Monthly Budget
const budgetForm = document.getElementById("budgetForm");
const budgetInput = document.getElementById("budgetInput");

const budgetTotalElement = document.getElementById("budgetTotal");
const budgetSpentElement = document.getElementById("budgetSpent");
const budgetRemainingElement = document.getElementById("budgetRemaining");

const budgetProgressText = document.getElementById("budgetProgressText");
const budgetProgressAmount = document.getElementById("budgetProgressAmount");
const budgetProgressBar = document.getElementById("budgetProgressBar");
const budgetMessage = document.getElementById("budgetMessage");


// Formatiranje novca
function formatMoney(amount) {
    return "€" + amount.toFixed(2);
}


// Postavljanje danasnjeg datuma
function setCurrentDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}


// Postavljanje trenutnog mjeseca
function setCurrentMonth() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");

    monthPicker.value = `${year}-${month}`;
}


// Cuvanje transakcija
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}


// Cuvanje budzeta
function saveBudgets() {
    localStorage.setItem("monthlyBudgets", JSON.stringify(monthlyBudgets));
}


// Resetovanje forme
function resetForm() {
    transactionForm.reset();

    editingTransaction = null;

    formTitle.textContent = "Add Transaction";
    addButton.textContent = "Add Transaction";

    cancelEditButton.hidden = true;

    setCurrentDate();
}


// Azuriranje ukupnih prihoda, rashoda i balansa
function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;

    for (let transaction of transactions) {
        const amount = Number(transaction.amount);

        if (transaction.type === "income") {
            totalIncome += amount;
        } else {
            totalExpenses += amount;
        }
    }

    const balance = totalIncome - totalExpenses;

    balanceElement.textContent = formatMoney(balance);
    totalIncomeElement.textContent = formatMoney(totalIncome);
    totalExpensesElement.textContent = formatMoney(totalExpenses);

    transactionCountElement.textContent = transactions.length;
}


// Prikaz transakcija
function renderTransactions() {
    transactionsList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const selectedCategory = filterCategory.value;
    const selectedSort = sortTransactions.value;

    // Filtriranje transakcija
    let filteredTransactions = transactions.filter(function(transaction) {
        const matchesSearch = transaction.description.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Sortiranje transakcija
    if (selectedSort === "newest") {
        filteredTransactions.sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        });
    }

    if (selectedSort === "oldest") {
        filteredTransactions.sort(function(a, b) {
            return new Date(a.date) - new Date(b.date);
        });
    }

    if (selectedSort === "highest") {
        filteredTransactions.sort(function(a, b) {
            return Number(b.amount) - Number(a.amount);
        });
    }

    if (selectedSort === "lowest") {
        filteredTransactions.sort(function(a, b) {
            return Number(a.amount) - Number(b.amount);
        });
    }

    // Ako nema transakcija
    if (filteredTransactions.length === 0) {
        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No transactions found.";

        transactionsList.appendChild(message);
        return;
    }

    // Prikaz svake transakcije
    for (let transaction of filteredTransactions) {
        const transactionItem = document.createElement("div");
        transactionItem.className = "transaction-item";

        const transactionInfo = document.createElement("div");
        transactionInfo.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent = transaction.category + " | " + transaction.date;

        transactionInfo.appendChild(title);
        transactionInfo.appendChild(details);

        const transactionRight = document.createElement("div");
        transactionRight.className = "transaction-right";

        const amount = document.createElement("span");
        amount.className = "transaction-amount";

        if (transaction.type === "income") {
            amount.textContent = "+ " + formatMoney(Number(transaction.amount));
            amount.classList.add("income-text");
        } else {
            amount.textContent = "- " + formatMoney(Number(transaction.amount));
            amount.classList.add("expense-text");
        }

        const buttons = document.createElement("div");
        buttons.className = "transaction-buttons";

        // Edit dugme
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", function() {
            editTransaction(transaction);
        });

        // Delete dugme
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction);
        });

        buttons.appendChild(editButton);
        buttons.appendChild(deleteButton);

        transactionRight.appendChild(amount);
        transactionRight.appendChild(buttons);

        transactionItem.appendChild(transactionInfo);
        transactionItem.appendChild(transactionRight);

        transactionsList.appendChild(transactionItem);
    }
}


// Dodavanje ili izmjena transakcije
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const type = typeInput.value;
    const category = categoryInput.value;

    if (description === "" || amount <= 0 || date === "") {
        return;
    }

    if (editingTransaction !== null) {
        // Izmjena postojece transakcije
        editingTransaction.description = description;
        editingTransaction.amount = amount;
        editingTransaction.date = date;
        editingTransaction.type = type;
        editingTransaction.category = category;

    } else {
        // Dodavanje nove transakcije
        const newTransaction = {
            description: description,
            amount: amount,
            date: date,
            type: type,
            category: category
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    resetForm();
    updateAll();
});


// Priprema transakcije za izmjenu
function editTransaction(transaction) {
    editingTransaction = transaction;

    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    dateInput.value = transaction.date;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;

    formTitle.textContent = "Edit Transaction";
    addButton.textContent = "Save Changes";

    cancelEditButton.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Otkazivanje izmjene
cancelEditButton.addEventListener("click", function() {
    resetForm();
});


// Brisanje pojedinacne transakcije
function deleteTransaction(transaction) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) {
        return;
    }

    if (editingTransaction === transaction) {
        resetForm();
    }

    transactions = transactions.filter(function(item) {
        return item !== transaction;
    });

    saveTransactions();
    updateAll();
}


// Brisanje svih transakcija
clearButton.addEventListener("click", function() {
    if (transactions.length === 0) {
        return;
    }

    const confirmed = confirm("Are you sure you want to delete all transactions?");

    if (!confirmed) {
        return;
    }

    transactions = [];

    resetForm();
    saveTransactions();
    updateAll();
});


// Pretraga, filter i sortiranje
searchInput.addEventListener("input", renderTransactions);
filterCategory.addEventListener("change", renderTransactions);
sortTransactions.addEventListener("change", renderTransactions);


// Racunanje mjesecnih prihoda i rashoda
function getMonthlyTotals() {
    const selectedMonth = monthPicker.value;

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    for (let transaction of transactions) {
        if (transaction.date.startsWith(selectedMonth)) {
            if (transaction.type === "income") {
                monthlyIncome += Number(transaction.amount);
            } else {
                monthlyExpenses += Number(transaction.amount);
            }
        }
    }

    return {
        income: monthlyIncome,
        expenses: monthlyExpenses
    };
}


// Monthly Overview
function updateMonthlyOverview() {
    const totals = getMonthlyTotals();

    const monthlyIncome = totals.income;
    const monthlyExpenses = totals.expenses;
    const monthlyBalance = monthlyIncome - monthlyExpenses;

    monthlyIncomeElement.textContent = formatMoney(monthlyIncome);
    monthlyExpensesElement.textContent = formatMoney(monthlyExpenses);
    monthlyBalanceElement.textContent = formatMoney(monthlyBalance);

    incomeChartValue.textContent = formatMoney(monthlyIncome);
    expensesChartValue.textContent = formatMoney(monthlyExpenses);

    // Odredjivanje sirine grafikona
    const maxAmount = Math.max(monthlyIncome, monthlyExpenses);

    if (maxAmount === 0) {
        incomeBar.style.width = "0%";
        expensesBar.style.width = "0%";
    } else {
        incomeBar.style.width = (monthlyIncome / maxAmount * 100) + "%";
        expensesBar.style.width = (monthlyExpenses / maxAmount * 100) + "%";
    }
}


// Category Breakdown
function updateCategoryBreakdown() {
    const selectedMonth = monthPicker.value;

    let categoryTotals = {};
    let totalExpenses = 0;

    // Prolazimo kroz sve transakcije
    for (let transaction of transactions) {
        if (
            transaction.date.startsWith(selectedMonth) &&
            transaction.type === "expense"
        ) {
            const category = transaction.category;
            const amount = Number(transaction.amount);

            if (categoryTotals[category] === undefined) {
                categoryTotals[category] = 0;
            }

            categoryTotals[category] += amount;
            totalExpenses += amount;
        }
    }

    categoryBreakdown.innerHTML = "";

    // Ako nema rashoda
    if (totalExpenses === 0) {
        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No expenses for this month yet.";

        categoryBreakdown.appendChild(message);
        return;
    }

    // Sortiranje kategorija od najvece potrosnje
    let categories = Object.entries(categoryTotals);

    categories.sort(function(a, b) {
        return b[1] - a[1];
    });

    // Prikaz kategorija
    for (let category of categories) {
        const categoryName = category[0];
        const categoryAmount = category[1];

        const percentage = (categoryAmount / totalExpenses) * 100;

        const categoryItem = document.createElement("div");
        categoryItem.className = "category-item";

        const categoryInfo = document.createElement("div");
        categoryInfo.className = "category-info";

        const categoryLeft = document.createElement("div");

        const name = document.createElement("p");
        name.className = "category-name";
        name.textContent = categoryName;

        const percentageText = document.createElement("p");
        percentageText.className = "category-percentage";
        percentageText.textContent = percentage.toFixed(1) + "% of expenses";

        const amount = document.createElement("p");
        amount.className = "category-amount";
        amount.textContent = formatMoney(categoryAmount);

        categoryLeft.appendChild(name);
        categoryLeft.appendChild(percentageText);

        categoryInfo.appendChild(categoryLeft);
        categoryInfo.appendChild(amount);

        const barBackground = document.createElement("div");
        barBackground.className = "category-bar-background";

        const bar = document.createElement("div");
        bar.className = "category-bar";
        bar.style.width = percentage + "%";

        barBackground.appendChild(bar);

        categoryItem.appendChild(categoryInfo);
        categoryItem.appendChild(barBackground);

        categoryBreakdown.appendChild(categoryItem);
    }
}


// Monthly Budget
function updateBudget() {
    const selectedMonth = monthPicker.value;

    // Uzimamo budzet za izabrani mjesec
    const budget = Number(monthlyBudgets[selectedMonth]) || 0;

    // Uzimamo ukupne rashode za taj mjesec
    const totals = getMonthlyTotals();
    const spent = totals.expenses;

    const remaining = budget - spent;

    budgetTotalElement.textContent = formatMoney(budget);
    budgetSpentElement.textContent = formatMoney(spent);

    budgetProgressBar.classList.remove("warning", "over-budget");
    budgetMessage.className = "budget-message";

    // Ako budzet nije postavljen
    if (budget === 0) {
        budgetRemainingElement.textContent = formatMoney(0);

        budgetProgressText.textContent = "0% used";
        budgetProgressAmount.textContent = formatMoney(spent) + " / €0.00";

        budgetProgressBar.style.width = "0%";

        budgetMessage.textContent =
            "Set a monthly budget to start tracking your spending.";

        return;
    }

    // Racunanje procenta potrosenog budzeta
    const percentage = (spent / budget) * 100;

    // Progress bar ne moze biti siri od 100%
    const progressWidth = Math.min(percentage, 100);

    budgetProgressBar.style.width = progressWidth + "%";

    budgetProgressText.textContent = percentage.toFixed(1) + "% used";

    budgetProgressAmount.textContent =
        formatMoney(spent) + " / " + formatMoney(budget);

    // Ako je budzet prekoracen
    if (remaining < 0) {
        budgetRemainingElement.textContent =
            "-" + formatMoney(Math.abs(remaining));

        budgetProgressBar.classList.add("over-budget");

        budgetMessage.classList.add("danger");

        budgetMessage.textContent =
            "Warning! You have exceeded your monthly budget by " +
            formatMoney(Math.abs(remaining)) + ".";

    } else if (percentage >= 80) {
        // Upozorenje kada je potroseno 80% ili vise
        budgetRemainingElement.textContent = formatMoney(remaining);

        budgetProgressBar.classList.add("warning");

        budgetMessage.classList.add("warning");

        budgetMessage.textContent =
            "Careful! You have used " + percentage.toFixed(1) +
            "% of your budget.";

    } else {
        // Sve je u redu
        budgetRemainingElement.textContent = formatMoney(remaining);

        budgetMessage.classList.add("success");

        budgetMessage.textContent =
            "You are within your monthly budget. Keep it up!";
    }
}


// Postavljanje i cuvanje budzeta
budgetForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const budget = Number(budgetInput.value);
    const selectedMonth = monthPicker.value;

    if (budget <= 0 || selectedMonth === "") {
        return;
    }

    // Budzet se cuva pod izabranim mjesecom
    monthlyBudgets[selectedMonth] = budget;

    saveBudgets();

    budgetInput.value = "";

    updateBudget();
});


// Azuriranje svih djelova aplikacije
function updateAll() {
    updateSummary();
    updateMonthlyOverview();
    updateCategoryBreakdown();
    updateBudget();
    renderTransactions();
}


// Promjena mjeseca
monthPicker.addEventListener("change", function() {
    updateAll();
});


// Pokretanje aplikacije
setCurrentDate();
setCurrentMonth();
updateAll();
