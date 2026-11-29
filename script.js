// Ucitavanje sacuvanih transakcija
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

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

// Element za Category Breakdown
const categoryBreakdown = document.getElementById("categoryBreakdown");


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


// Cuvanje transakcija u localStorage
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}


// Resetovanje forme nakon dodavanja ili izmjene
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


// Dodavanje ili cuvanje izmijenjene transakcije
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


// Monthly Overview
function updateMonthlyOverview() {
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

    // Objekat u kojem cuvamo ukupne rashode po kategorijama
    let categoryTotals = {};

    let totalExpenses = 0;

    // Prolazimo kroz sve transakcije
    for (let transaction of transactions) {

        // Uzimamo samo rashode iz izabranog mjeseca
        if (
            transaction.date.startsWith(selectedMonth) &&
            transaction.type === "expense"
        ) {
            const category = transaction.category;
            const amount = Number(transaction.amount);

            // Ako kategorija jos ne postoji, pocinje od nule
            if (categoryTotals[category] === undefined) {
                categoryTotals[category] = 0;
            }

            // Dodajemo iznos u odgovarajucu kategoriju
            categoryTotals[category] += amount;

            totalExpenses += amount;
        }
    }

    // Brisemo prethodni prikaz
    categoryBreakdown.innerHTML = "";

    // Ako nema rashoda u izabranom mjesecu
    if (totalExpenses === 0) {
        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No expenses for this month yet.";

        categoryBreakdown.appendChild(message);
        return;
    }

    // Pretvaramo kategorije u niz radi sortiranja
    let categories = Object.entries(categoryTotals);

    // Sortiramo kategorije od najvece potrosnje ka najmanjoj
    categories.sort(function(a, b) {
        return b[1] - a[1];
    });

    // Prikaz svake kategorije
    for (let category of categories) {
        const categoryName = category[0];
        const categoryAmount = category[1];

        // Racunamo procenat potrosnje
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

        // Pozadina grafikona
        const barBackground = document.createElement("div");
        barBackground.className = "category-bar-background";

        // Traka koja pokazuje procenat potrosnje
        const bar = document.createElement("div");
        bar.className = "category-bar";
        bar.style.width = percentage + "%";

        barBackground.appendChild(bar);

        categoryItem.appendChild(categoryInfo);
        categoryItem.appendChild(barBackground);

        categoryBreakdown.appendChild(categoryItem);
    }
}


// Azuriranje svih djelova aplikacije
function updateAll() {
    updateSummary();
    updateMonthlyOverview();
    updateCategoryBreakdown();
    renderTransactions();
}


// Promjena mjeseca
monthPicker.addEventListener("change", function() {
    updateMonthlyOverview();
    updateCategoryBreakdown();
});


// Pokretanje aplikacije
setCurrentDate();
setCurrentMonth();
updateAll();
