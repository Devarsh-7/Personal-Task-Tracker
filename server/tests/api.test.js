import express from 'express';
import cors from 'cors';
import taskRoutes from '../routes/tasks.js';

// Create a test instance of the Express server without Mongoose database initialization.
// This allows us to test server-side routing and validation logic.
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/tasks', taskRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

async function runTests() {
  console.log('\n--- RUNNING BACKEND API VALIDATION TESTS ---');
  
  const server = app.listen(5099, async () => {
    console.log('Temporary Test Server running on port 5099');
    let passedCount = 0;
    let failedCount = 0;
    
    try {
      // Test 1: Health check endpoint
      const healthRes = await fetch('http://localhost:5099/health');
      const healthData = await healthRes.json();
      if (healthRes.status === 200 && healthData.status === 'OK') {
        console.log('✔ Test 1: Health check endpoint - PASSED');
        passedCount++;
      } else {
        console.error('✘ Test 1: Health check endpoint - FAILED');
        failedCount++;
      }

      // Test 2: Validation - Missing Title
      const resMissingTitle = await fetch('http://localhost:5099/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: 'Test description' })
      });
      const dataMissingTitle = await resMissingTitle.json();
      if (resMissingTitle.status === 400 && dataMissingTitle.message === 'Task title is required') {
        console.log('✔ Test 2: Validation (Missing Title) - PASSED');
        passedCount++;
      } else {
        console.error('✘ Test 2: Validation (Missing Title) - FAILED', dataMissingTitle);
        failedCount++;
      }

      // Test 3: Validation - Title too long (>100 chars)
      const longTitle = 'a'.repeat(101);
      const resLongTitle = await fetch('http://localhost:5099/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: longTitle })
      });
      const dataLongTitle = await resLongTitle.json();
      if (resLongTitle.status === 400 && dataLongTitle.message === 'Title cannot exceed 100 characters') {
        console.log('✔ Test 3: Validation (Title too long) - PASSED');
        passedCount++;
      } else {
        console.error('✘ Test 3: Validation (Title too long) - FAILED', dataLongTitle);
        failedCount++;
      }

      // Test 4: Validation - Description too long (>300 chars)
      const longDesc = 'a'.repeat(301);
      const resLongDesc = await fetch('http://localhost:5099/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Valid Title', description: longDesc })
      });
      const dataLongDesc = await resLongDesc.json();
      if (resLongDesc.status === 400 && dataLongDesc.message === 'Description cannot exceed 300 characters') {
        console.log('✔ Test 4: Validation (Description too long) - PASSED');
        passedCount++;
      } else {
        console.error('✘ Test 4: Validation (Description too long) - FAILED', dataLongDesc);
        failedCount++;
      }

      // Test 5: Validation - Invalid due date format
      const resBadDate = await fetch('http://localhost:5099/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Valid Title', dueDate: 'not-a-date' })
      });
      const dataBadDate = await resBadDate.json();
      if (resBadDate.status === 400 && dataBadDate.message === 'Invalid due date format') {
        console.log('✔ Test 5: Validation (Invalid due date) - PASSED');
        passedCount++;
      } else {
        console.error('✘ Test 5: Validation (Invalid due date) - FAILED', dataBadDate);
        failedCount++;
      }

      console.log(`\nTest results: ${passedCount} passed, ${failedCount} failed`);
    } catch (err) {
      console.error('Test execution failed with error:', err);
    } finally {
      server.close(() => {
        console.log('Temporary Test Server shut down');
      });
    }
  });
}

runTests();
