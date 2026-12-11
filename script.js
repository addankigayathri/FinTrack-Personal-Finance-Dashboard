const transactionForm = document.getElementById("transaction-form");
const transactionList = document.getElementById("transaction-list");

const dateInput = document.getElementById("date");

const budgetInput = document.getElementById("budget-amount");
const saveBudgetButton = document.getElementById("save-budget");

const searchInput = document.getElementById("search");
const filterType = document.getElementById("filter-type");



//LOAD DATA FROM LOCAL STORAGE

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let monthlyBudget = Number(
    localStorage.getItem("monthlyBudget")
) || 0;

let expenseChart = null;


//GET LOCAL DATE

function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = getLocalDateString();

budgetInput.value = monthlyBudget || "";



//ADD NEW TRANSACTION


transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = document.getElementById("description").value.trim();

    const amount = Number(document.getElementById("amount").value);

    const category = document.getElementById("category").value;

    const type = document.getElementById("transaction-type").value;

    const date = dateInput.value;


    // Validate transaction details

    if (
        description === "" ||
        amount <= 0 ||
        category === "" ||
        date === ""
    ) {
        alert("Please enter valid transaction details.");
        return;
    }


    // Create transaction object

    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        category: category,
        type: type,
        date: date
    };


    // Add transaction to array

    transactions.push(transaction);


    // Save and update dashboard

    saveTransactions();

    updateDashboard();


    // Clear form

    transactionForm.reset();

    dateInput.value = getLocalDateString();

});


//SAVE TRANSACTIONS


function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}



//UPDATE SUMMARY CARDS


function updateSummary() {

    let totalIncome = 0;

    let totalExpenses = 0;


    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {

            totalIncome += transaction.amount;

        } else if (transaction.type === "expense") {

            totalExpenses += transaction.amount;

        }

    });


    const balance = totalIncome - totalExpenses;


    document.getElementById("income").textContent =
        "₹" + totalIncome.toLocaleString("en-IN");

    document.getElementById("expenses").textContent =
        "₹" + totalExpenses.toLocaleString("en-IN");

    document.getElementById("balance").textContent =
        "₹" + balance.toLocaleString("en-IN");

}



//DISPLAY TRANSACTIONS

function displayTransactions(filteredTransactions = transactions) {

    transactionList.innerHTML = "";


    if (filteredTransactions.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = "No transactions found.";

        row.appendChild(cell);

        transactionList.appendChild(row);

        return;

    }


    filteredTransactions.forEach(function(transaction) {

        const row = document.createElement("tr");


        // Date

        const dateCell = document.createElement("td");

        dateCell.textContent = transaction.date;


        // Description

        const descriptionCell = document.createElement("td");

        descriptionCell.textContent = transaction.description;


        // Category

        const categoryCell = document.createElement("td");

        categoryCell.textContent = transaction.category;


        // Type

        const typeCell = document.createElement("td");

        typeCell.textContent = transaction.type;


        // Amount

        const amountCell = document.createElement("td");

        amountCell.textContent =
            "₹" + transaction.amount.toLocaleString("en-IN");

        amountCell.className =
            transaction.type === "income"
                ? "income-text"
                : "expense-text";


        // Delete button

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            deleteTransaction(transaction.id);

        });


        actionCell.appendChild(deleteButton);


        // Add cells to row

        row.appendChild(dateCell);

        row.appendChild(descriptionCell);

        row.appendChild(categoryCell);

        row.appendChild(typeCell);

        row.appendChild(amountCell);

        row.appendChild(actionCell);


        transactionList.appendChild(row);

    });

}


//DELETE TRANSACTION


function deleteTransaction(id) {

    transactions = transactions.filter(function(transaction) {

        return transaction.id !== id;

    });


    saveTransactions();

    updateDashboard();

}



//SAVE MONTHLY BUDGET


saveBudgetButton.addEventListener("click", function() {

    const enteredBudget = Number(budgetInput.value);


    if (enteredBudget <= 0 || !Number.isFinite(enteredBudget)) {

        alert("Please enter a valid budget.");

        return;

    }


    monthlyBudget = enteredBudget;


    localStorage.setItem(
        "monthlyBudget",
        monthlyBudget
    );


    updateBudget();

});



//UPDATE BUDGET


function updateBudget() {

    // Get current month in YYYY-MM format

    const currentMonth = getLocalDateString().slice(0, 7);


    let monthlyExpenses = 0;


    // Calculate expenses for current month only

    transactions.forEach(function(transaction) {

        if (
            transaction.type === "expense" &&
            transaction.date.startsWith(currentMonth)
        ) {

            monthlyExpenses += transaction.amount;

        }

    });


    // Calculate remaining budget

    const remainingBudget = monthlyBudget - monthlyExpenses;


    // Display budget information

    document.getElementById("budget-total").textContent =
        "₹" + monthlyBudget.toLocaleString("en-IN");

    document.getElementById("monthly-expenses").textContent =
        "₹" + monthlyExpenses.toLocaleString("en-IN");

    document.getElementById("remaining-budget").textContent =
        "₹" + remainingBudget.toLocaleString("en-IN");


    // Calculate progress percentage

    let percentage = 0;

    if (monthlyBudget > 0) {

        percentage = (monthlyExpenses / monthlyBudget) * 100;

    }


    // Update progress bar

    document.getElementById("budget-progress").style.width =
        Math.min(percentage, 100) + "%";


    // Display budget message

    const message = document.getElementById("budget-message");


    if (monthlyBudget === 0) {

        message.textContent = "Please set your monthly budget.";

    } else if (remainingBudget < 0) {

        message.textContent = "You have exceeded your monthly budget.";

    } else {

        message.textContent = "You are within your monthly budget.";

    }

}



//EXPENSE CHART


function updateChart() {

    const categoryTotals = {};


    // Calculate expenses by category

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            if (categoryTotals[transaction.category] === undefined) {

                categoryTotals[transaction.category] = 0;

            }

            categoryTotals[transaction.category] += transaction.amount;

        }

    });


    const categories = Object.keys(categoryTotals);

    const amounts = Object.values(categoryTotals);


    const chartCanvas = document.getElementById("expense-chart");


    // Destroy old chart before creating a new one

    if (expenseChart !== null) {

        expenseChart.destroy();

    }


    // Create chart only if Chart.js is available

    if (typeof Chart === "undefined") {

        console.warn("Chart.js could not be loaded.");

        return;

    }


    expenseChart = new Chart(chartCanvas, {

        type: "doughnut",

        data: {

            labels: categories,

            datasets: [{

                label: "Expenses",

                data: amounts,

                borderWidth: 1

            }]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {

                    position: "bottom"

                }

            }

        }

    });

}



//SEARCH AND FILTER TRANSACTIONS


function filterTransactions() {

    const searchText = searchInput.value.toLowerCase();

    const selectedType = filterType.value;


    const filteredTransactions = transactions.filter(function(transaction) {

        const matchesSearch =

            transaction.description.toLowerCase().includes(searchText) ||

            transaction.category.toLowerCase().includes(searchText);


        const matchesType =

            selectedType === "all" ||

            transaction.type === selectedType;


        return matchesSearch && matchesType;

    });


    displayTransactions(filteredTransactions);

}


searchInput.addEventListener("input", filterTransactions);

filterType.addEventListener("change", filterTransactions);



//UPDATE COMPLETE DASHBOARD


function updateDashboard() {

    updateSummary();

    filterTransactions();

    updateBudget();

    updateChart();

}



//INITIALIZE DASHBOARD


updateDashboard();
