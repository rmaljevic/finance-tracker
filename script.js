
// Ucitavanje sacuvanih podataka
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let monthlyBudgets = JSON.parse(localStorage.getItem("monthlyBudgets")) || {};

let editingId = null;

// Uzimanje HTML elemenata
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");

const transactionsList = document.getElementById("transactionsList");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const sortSelect = document.getElementById("sortSelect");

const monthPicker = document.getElementById("monthPicker");
const budgetForm = document.getElementById("budgetForm");
const budgetInput = document.getElementById("budgetInput");

const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");


// Sacuvaj transakcije
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Sacuvaj budzete
function saveBudgets() {
    localStorage.setItem("monthlyBudgets", JSON.stringify(monthlyBudgets));
}

// Formatiranje novca
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IE", {
        style: "currency",
        currency: "EUR"
    }).format(amount);
}

// Dobijanje danasnjeg datuma
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Dobijanje mjeseca iz datuma
function getMonth(date) {
    return date.substring(0, 7);
}

// Formatiranje mjeseca za prikaz
function formatMonth(month) {
    const date = new Date(month + "-01T00:00:00");

    return date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });
}


// GLAVNE STATISTIKE
function updateSummary() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += Number(transaction.amount);
        } else {
            expenses += Number(transaction.amount);
        }
    });

    const balance = income - expenses;

    document.getElementById("balance").textContent = formatMoney(balance);
    document.getElementById("totalIncome").textContent = formatMoney(income);
    document.getElementById("totalExpenses").textContent = formatMoney(expenses);
    document.getElementById("transactionCount").textContent = transactions.length;
}


// DODATNA STATISTIKA
function updateDashboardStatistics() {
    let totalIncome = 0;
    let totalExpenses = 0;
    let expenseCount = 0;
    let highestExpense = 0;
    let highestExpenseName = "No expenses yet";

    let monthlyExpenses = {};

    transactions.forEach(function(transaction) {
        const amount = Number(transaction.amount);

        if (transaction.type === "income") {
            totalIncome += amount;
        } else {
            totalExpenses += amount;
            expenseCount++;

            if (amount > highestExpense) {
                highestExpense = amount;
                highestExpenseName = transaction.description;
            }

            const month = getMonth(transaction.date);

            if (!monthlyExpenses[month]) {
                monthlyExpenses[month] = 0;
            }

            monthlyExpenses[month] += amount;
        }
    });

    // Prosjecna potrosnja po mjesecu
    const months = Object.keys(monthlyExpenses);

    let averageMonthlySpending = 0;

    if (months.length > 0) {
        averageMonthlySpending = totalExpenses / months.length;
    }

    // Prosjecan iznos jednog troska
    let averageExpense = 0;

    if (expenseCount > 0) {
        averageExpense = totalExpenses / expenseCount;
    }

    // Stopa stednje
    let savingsRate = 0;

    if (totalIncome > 0) {
        savingsRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
    }

    document.getElementById("averageMonthlySpending").textContent =
        formatMoney(averageMonthlySpending);

    document.getElementById("averageExpense").textContent =
        formatMoney(averageExpense);

    document.getElementById("savingsRate").textContent =
        savingsRate.toFixed(1) + "%";

    document.getElementById("highestExpense").textContent =
        formatMoney(highestExpense);

    document.getElementById("highestExpenseName").textContent =
        highestExpenseName;

    // Najbolji i najgori mjesec
    if (months.length === 0) {
        document.getElementById("bestMonth").textContent = "No data yet";
        document.getElementById("worstMonth").textContent = "No data yet";

        document.getElementById("bestMonthAmount").textContent = "€0.00 spent";
        document.getElementById("worstMonthAmount").textContent = "€0.00 spent";

        return;
    }

    let bestMonth = months[0];
    let worstMonth = months[0];

    months.forEach(function(month) {
        if (monthlyExpenses[month] < monthlyExpenses[bestMonth]) {
            bestMonth = month;
        }

        if (monthlyExpenses[month] > monthlyExpenses[worstMonth]) {
            worstMonth = month;
        }
    });

    document.getElementById("bestMonth").textContent = formatMonth(bestMonth);
    document.getElementById("bestMonthAmount").textContent =
        formatMoney(monthlyExpenses[bestMonth]) + " spent";

    document.getElementById("worstMonth").textContent = formatMonth(worstMonth);
    document.getElementById("worstMonthAmount").textContent =
        formatMoney(monthlyExpenses[worstMonth]) + " spent";
}


// RACUNANJE UKUPNIH VRIJEDNOSTI ZA IZABRANI MJESEC
function getMonthlyTotals() {
    const selectedMonth = monthPicker.value;

    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {
        if (getMonth(transaction.date) === selectedMonth) {
            if (transaction.type === "income") {
                income += Number(transaction.amount);
            } else {
                expenses += Number(transaction.amount);
            }
        }
    });

    return {
        income: income,
        expenses: expenses
    };
}


// MONTHLY OVERVIEW
function updateMonthlyOverview() {
    const totals = getMonthlyTotals();

    const income = totals.income;
    const expenses = totals.expenses;
    const balance = income - expenses;

    document.getElementById("monthlyIncome").textContent = formatMoney(income);
    document.getElementById("monthlyExpenses").textContent = formatMoney(expenses);
    document.getElementById("monthlyBalance").textContent = formatMoney(balance);

    document.getElementById("incomeBarAmount").textContent = formatMoney(income);
    document.getElementById("expenseBarAmount").textContent = formatMoney(expenses);

    const highestValue = Math.max(income, expenses, 1);

    document.getElementById("incomeBar").style.width =
        (income / highestValue * 100) + "%";

    document.getElementById("expenseBar").style.width =
        (expenses / highestValue * 100) + "%";
}


// CATEGORY BREAKDOWN
function updateCategoryBreakdown() {
    const selectedMonth = monthPicker.value;
    const categoryTotals = {};

    let totalExpenses = 0;

    transactions.forEach(function(transaction) {
        if (
            transaction.type === "expense" &&
            getMonth(transaction.date) === selectedMonth
        ) {
            const category = transaction.category;
            const amount = Number(transaction.amount);

            if (!categoryTotals[category]) {
                categoryTotals[category] = 0;
            }

            categoryTotals[category] += amount;
            totalExpenses += amount;
        }
    });

    const categoryBreakdown = document.getElementById("categoryBreakdown");
    categoryBreakdown.innerHTML = "";

    if (totalExpenses === 0) {
        categoryBreakdown.innerHTML =
            '<p class="empty-message">No expenses for this month.</p>';
        return;
    }

    const categories = Object.entries(categoryTotals);

    categories.sort(function(a, b) {
        return b[1] - a[1];
    });

    categories.forEach(function(item) {
        const category = item[0];
        const amount = item[1];
        const percentage = (amount / totalExpenses) * 100;

        const categoryItem = document.createElement("div");
        categoryItem.className = "category-item";

        categoryItem.innerHTML = `
            <div class="category-info">
                <strong>${category}</strong>
                <span>${formatMoney(amount)} · ${percentage.toFixed(1)}%</span>
            </div>

            <div class="category-bar-background">
                <div class="category-bar" style="width: ${percentage}%"></div>
            </div>
        `;

        categoryBreakdown.appendChild(categoryItem);
    });
}


// MONTHLY BUDGET
function updateBudget() {
    const selectedMonth = monthPicker.value;
    const budget = Number(monthlyBudgets[selectedMonth]) || 0;

    const totals = getMonthlyTotals();
    const spent = totals.expenses;
    const remaining = budget - spent;

    document.getElementById("budgetTotal").textContent = formatMoney(budget);
    document.getElementById("budgetSpent").textContent = formatMoney(spent);
    document.getElementById("budgetRemaining").textContent = formatMoney(remaining);

    const progressBar = document.getElementById("budgetProgressBar");
    const progressText = document.getElementById("budgetProgressText");
    const progressAmount = document.getElementById("budgetProgressAmount");
    const message = document.getElementById("budgetMessage");

    progressBar.className = "budget-progress-bar";
    message.className = "budget-message";

    if (budget === 0) {
        progressBar.style.width = "0%";
        progressText.textContent = "Set a budget to track your spending";
        progressAmount.textContent = "0%";
        message.textContent = "Enter your monthly budget above.";
        return;
    }

    const percentage = (spent / budget) * 100;
    const displayedPercentage = Math.min(percentage, 100);

    progressBar.style.width = displayedPercentage + "%";
    progressAmount.textContent = percentage.toFixed(1) + "%";

    if (remaining < 0) {
        progressBar.classList.add("over-budget");
        message.classList.add("danger");
        message.textContent =
            "You are over budget by " + formatMoney(Math.abs(remaining)) + ".";
    } else if (percentage >= 80) {
        progressBar.classList.add("warning");
        message.classList.add("warning");
        message.textContent = "Careful! You have used most of your budget.";
    } else {
        message.classList.add("success");
        message.textContent = "You are within your monthly budget.";
    }

    progressText.textContent = "Monthly spending progress";
}


// PRIKAZ TRANSAKCIJA
function displayTransactions() {
    const searchValue = searchInput.value.toLowerCase();
    const selectedCategory = filterCategory.value;
    const sortValue = sortSelect.value;

    let filteredTransactions = transactions.filter(function(transaction) {
        const matchesSearch = transaction.description.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Sortiranje transakcija
    if (sortValue === "newest") {
        filteredTransactions.sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        });
    } else if (sortValue === "oldest") {
        filteredTransactions.sort(function(a, b) {
            return new Date(a.date) - new Date(b.date);
        });
    } else if (sortValue === "highest") {
        filteredTransactions.sort(function(a, b) {
            return Number(b.amount) - Number(a.amount);
        });
    } else if (sortValue === "lowest") {
        filteredTransactions.sort(function(a, b) {
            return Number(a.amount) - Number(b.amount);
        });
    }

    transactionsList.innerHTML = "";

    if (filteredTransactions.length === 0) {
        transactionsList.innerHTML =
            '<p class="empty-message">No transactions found.</p>';
        return;
    }

    filteredTransactions.forEach(function(transaction) {
        const transactionItem = document.createElement("div");
        transactionItem.className = "transaction-item";

        const sign = transaction.type === "income" ? "+" : "-";
        const amountClass = transaction.type === "income" ? "income-text" : "expense-text";
        const icon = transaction.type === "income" ? "↗" : "↘";

        transactionItem.innerHTML = `
            <div class="transaction-left">
                <div class="transaction-icon">${icon}</div>

                <div class="transaction-details">
                    <h4>${escapeHTML(transaction.description)}</h4>
                    <p>${escapeHTML(transaction.category)} · ${transaction.date}</p>
                </div>
            </div>

            <div class="transaction-right">
                <span class="transaction-amount ${amountClass}">
                    ${sign}${formatMoney(Number(transaction.amount))}
                </span>

                <div class="transaction-actions">
                    <button class="small-button edit-button" data-id="${transaction.id}">
                        Edit
                    </button>

                    <button class="small-button delete-button" data-id="${transaction.id}">
                        Delete
                    </button>
                </div>
            </div>
        `;

        transactionsList.appendChild(transactionItem);
    });
}


// ZASTITA TEKSTA KOJI KORISNIK UNOSI
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


// DODAVANJE I IZMJENA TRANSAKCIJA
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const type = typeInput.value;
    const category = categoryInput.value;

    if (!description || amount <= 0 || !date) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editingId !== null) {
        const transaction = transactions.find(function(item) {
            return item.id === editingId;
        });

        if (transaction) {
            transaction.description = description;
            transaction.amount = amount;
            transaction.date = date;
            transaction.type = type;
            transaction.category = category;
        }

        editingId = null;
        submitButton.textContent = "Add Transaction";
        document.getElementById("formTitle").textContent = "Add Transaction";
        cancelEditButton.classList.add("hidden");

    } else {
        const newTransaction = {
            id: Date.now(),
            description: description,
            amount: amount,
            date: date,
            type: type,
            category: category
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    transactionForm.reset();
    dateInput.value = getTodayDate();

    updateAll();
});


// KLIK NA EDIT I DELETE
transactionsList.addEventListener("click", function(event) {
    const id = Number(event.target.dataset.id);

    if (!id) {
        return;
    }

    if (event.target.classList.contains("edit-button")) {
        editTransaction(id);
    }

    if (event.target.classList.contains("delete-button")) {
        deleteTransaction(id);
    }
});


// EDIT TRANSAKCIJE
function editTransaction(id) {
    const transaction = transactions.find(function(item) {
        return item.id === id;
    });

    if (!transaction) {
        return;
    }

    editingId = id;

    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    dateInput.value = transaction.date;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;

    submitButton.textContent = "Save Changes";
    document.getElementById("formTitle").textContent = "Edit Transaction";
    cancelEditButton.classList.remove("hidden");

    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// OTKAZIVANJE EDITOVANJA
cancelEditButton.addEventListener("click", function() {
    editingId = null;

    transactionForm.reset();
    dateInput.value = getTodayDate();

    submitButton.textContent = "Add Transaction";
    document.getElementById("formTitle").textContent = "Add Transaction";

    cancelEditButton.classList.add("hidden");
});


// BRISANJE TRANSAKCIJE
function deleteTransaction(id) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) {
        return;
    }

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateAll();
}


// BRISANJE SVIH TRANSAKCIJA
document.getElementById("clearButton").addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("There are no transactions to delete.");
        return;
    }

    const confirmed = confirm("Are you sure you want to delete all transactions?");

    if (!confirmed) {
        return;
    }

    transactions = [];
    editingId = null;

    saveTransactions();

    transactionForm.reset();
    dateInput.value = getTodayDate();

    submitButton.textContent = "Add Transaction";
    document.getElementById("formTitle").textContent = "Add Transaction";
    cancelEditButton.classList.add("hidden");

    updateAll();
});


// PRETRAGA, FILTER I SORTIRANJE
searchInput.addEventListener("input", displayTransactions);
filterCategory.addEventListener("change", displayTransactions);
sortSelect.addEventListener("change", displayTransactions);


// PROMJENA MJESECA
monthPicker.addEventListener("change", updateAll);


// POSTAVLJANJE BUDZETA
budgetForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const budget = Number(budgetInput.value);
    const selectedMonth = monthPicker.value;

    if (budget <= 0 || !selectedMonth) {
        alert("Please enter a valid budget.");
        return;
    }

    monthlyBudgets[selectedMonth] = budget;

    saveBudgets();
    budgetInput.value = "";

    updateBudget();
});


// CSV EXPORT
document.getElementById("exportButton").addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("There are no transactions to export.");
        return;
    }

    let csvContent = "Description,Amount,Date,Type,Category\n";

    transactions.forEach(function(transaction) {
        const row = [
            transaction.description,
            Number(transaction.amount).toFixed(2),
            transaction.date,
            transaction.type,
            transaction.category
        ];

        // Navodnici cuvaju tekst koji sadrzi zarez ili novi red
        const formattedRow = row.map(function(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        });

        csvContent += formattedRow.join(",") + "\n";
    });

    const file = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const downloadLink = document.createElement("a");
    const fileURL = URL.createObjectURL(file);

    downloadLink.href = fileURL;
    downloadLink.download = "finance-transactions.csv";

    document.body.appendChild(downloadLink);
    downloadLink.click();

    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(fileURL);
});


// OSVJEZAVANJE SVIH DIJELOVA
function updateAll() {
    updateSummary();
    updateDashboardStatistics();
    updateMonthlyOverview();
    updateCategoryBreakdown();
    updateBudget();
    displayTransactions();
}


// POCETNO POKRETANJE APLIKACIJE
document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

dateInput.value = getTodayDate();
monthPicker.value = getTodayDate().substring(0, 7);

updateAll();
