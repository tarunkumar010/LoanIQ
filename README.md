LoanIQ — AI-Powered Loan Management & Credit Risk Evaluation System
LoanIQ is a full-stack loan management application that evaluates loan applications using a machine-learning model. Applicants can submit applications and track their status, while loan officers can review applications and approve or reject them.
The application uses a React frontend, an Express API, MongoDB for persistence, and a Flask service that serves a scikit-learn credit-risk model.
Features
- Authentication and roles: JWT-based authentication for applicants and loan officers.
- Loan applications: Multi-step application form for applicant, employment, loan, and credit-history details.
- Credit-risk prediction: Flask API returns a Low, Medium, or High risk classification, class probabilities, and risk factors.
- Applicant dashboard: Applicants can view their submitted applications and decision status.
- Officer dashboard: Loan officers can review applications, filter by risk/status, view statistics, and approve or reject applications with notes.
- EMI calculation: Estimates monthly instalments using a 10.5% annual interest rate.
- Database persistence: Application and user data are stored in MongoDB.
- Machine-learning integration: The Node.js API calls the Flask prediction endpoint.
Technology Stack
Layer	Technologies
Frontend	React, Vite, Tailwind CSS
Backend API	Node.js, Express.js, Axios
Database	MongoDB, Mongoose
ML service	Python, Flask, scikit-learn, pandas, joblib
Authentication	JWT, bcryptjs


Project Structure
loan-risk/
├── client/          # React/Vite frontend
├── server/          # Express API and MongoDB models/routes
└── ml-service/      # Flask ML API and trained model

The trained model file is expected at ml-service/credit_risk_model.joblib.
Prerequisites
Install the following before running the application:
- Python 3.9 or a compatible version for the installed ML dependencies
- Node.js and npm
- MongoDB running locally, or a MongoDB connection URI
- Git (optional, for cloning the repository)

Configuration
Create or update server/.env with your local settings:
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/loan_risk
JWT_SECRET=replace_with_a_long_random_secret
ML_URL=http://127.0.0.1:8000
Do not commit .env files or real secrets to GitHub. Replace the example JWT_SECRET with a strong, unique secret before deployment.
Run the Application Locally
Run each service in a separate terminal from the project root.

1. Start the ML service
cd ml-service
pip install -r requirements.txt
python app.py
The ML API should be available at http://127.0.0.1:8000.
The service loads the already-trained credit_risk_model.joblib model. If you need to retrain it, first check the training script and dataset expected by your project. Do not run a training command unless the relevant script and data are present and configured.

2. Start the backend API
Make sure MongoDB is running, then open another terminal:
cd server
npm install
npm run dev
The API is configured to use port 5000. If the project includes a seed script and you want to load its demo data, inspect package.json to confirm the exact seed command before running it.

3. Start the frontend
Open a third terminal:
cd client
npm install
npm run dev
Vite will print the local URL in the terminal. It is commonly http://localhost:5173; if that port is already in use, Vite may choose another port, such as http://localhost:5174.
Demo Accounts
The project notes list the following demo accounts:
- Applicant: user@demo.com
- Loan officer: officer@bank.com
- Demo password: password123
These credentials will work only if the corresponding users exist in your MongoDB database. If login fails, check whether the project's seed script has been run and whether it creates these accounts. Do not use demo credentials in a production deployment.
Machine-Learning Model
The model was trained in Jupyter Notebook using the Kaggle Give Me Some Credit dataset. The prediction service uses these ten input features:

1. RevolvingUtilizationOfUnsecuredLines
2. age
3. NumberOfTime30-59DaysPastDueNotWorse
4. DebtRatio
5. MonthlyIncome
6. NumberOfOpenCreditLinesAndLoans
7. NumberOfTimes90DaysLate
8. NumberRealEstateLoansOrLines
9. NumberOfTime60-89DaysPastDueNotWorse
10. NumberOfDependents

The model returns a prediction and class probabilities. The application maps the predicted default probability to a risk label:
- Low: default probability below 0.25
- Medium: default probability from 0.25 to below 0.50
- High: default probability of 0.50 or above

These labels are estimates from the trained model, not a guarantee of whether an applicant will repay a loan. The model should be evaluated for bias, calibration, and performance on suitable data before any real lending use.
Recorded model evaluation
The following metrics were recorded during the notebook workflow:
Metric	Score
Accuracy	84.75%
Precision	25.68%
Recall	67.38%
F1-score	37.19%
ROC-AUC	85.30%


These are the recorded evaluation results for the notebook experiment; results may vary if the dataset split, preprocessing, or model configuration changes.
API Endpoints
The following endpoints are part of the project API:
Method	Endpoint	Purpose
POST	/api/auth/register	Register a user
POST	/api/auth/login	Log in
POST	/api/applications	Submit a loan application
GET	/api/applications/mine	List the signed-in applicant's applications
GET	/api/applications	List applications for officer review; supports risk/status filters if configured
PATCH	/api/applications/:id/decision	Approve or reject an application as an officer
GET	/api/stats	Retrieve officer dashboard statistics
GET	/health	Check ML service health
POST	/predict	Get a credit-risk prediction from the ML service


The application API is served by the backend on port 5000; the ML endpoints are served on port 8000.
Manual Test Checklist
- [ ] Start MongoDB, the ML service, the backend, and the frontend.
- [ ] Sign in as an applicant and submit a loan application.
- [ ] Confirm that a risk label, probability values, and EMI are displayed.
- [ ] Confirm that the application appears in the applicant's application list.
- [ ] Sign in as a loan officer and review the application.
- [ ] Approve or reject the application and add a note, if supported.
- [ ] Return to the applicant view and confirm that the status is updated.
Limitations and Future Improvements
- The model's output is an estimate and should not be the sole basis for a real credit decision.
- Validate all incoming application fields and add stronger API error handling.
- Add automated tests for authentication, application submission, and officer decisions.
- Review model fairness, calibration, and performance on representative data.
- Use HTTPS, a secure secrets manager, and production-ready database access controls before deployment.
Author
Tarun Kumar
GitHub profile: https://github.com/tarunkumar010