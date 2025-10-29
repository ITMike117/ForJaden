require('dotenv').config();

const API = require('./api');

function generateRandomText(l = 10) {
    const characters = 'ABCDEFabcdef0123456789';
    let result = '';
    for (let i = 0; i < l; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters.charAt(randomIndex);
    }
    return result;
}

function generateRandomDate(year = null, month = null, date = null) {
    if (!year) {
        year = Math.floor(Math.random() * 5 + new Date().getFullYear()).toString();
    }
    if (!month) {
        month = (Math.floor(Math.random() * 12) + 1).toString();
    }
    if (!date) {
        date = (Math.floor(Math.random() * 28) + 1).toString();
    }
    return `${year}-${month.padStart(2, '0')}-${date.padStart(2, '0')}`;
}

describe('API Tests', () => {
    let api = new API(process.env.BASE_URL, process.env.COOKIE_NAME, process.env.COOKIE_VALUE, process.env.ORIGIN);

    test('CREATE ONE', async () => {
        const text = generateRandomText();
        const date = generateRandomDate();
        let response = await api.createTask(text, date);

        if (!response.ok) {
            await response.text();
        }

        expect(response.ok).toBe(true);

        let task = await response.json();

        expect(task.text).toEqual(text);
        expect(task.date).toEqual(date);
        expect(task.done).toBe(false);
        expect(task).toHaveProperty('userId');

        response = await api.deleteTask(task._id);
        expect(response.ok).toBe(true);
    });

    test('READ ONE', async () => {
        const text = generateRandomText();
        const date = generateRandomDate();
        let response = await api.createTask(text, date);  
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
        let task = await response.json();
        
        response = await api.readTask(task._id);
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
        let fetchedTask = await response.json();
        
        expect(fetchedTask.text).toBe(text);
        expect(fetchedTask.date).toBe(date);
        expect(fetchedTask.done).toBe(false);
        expect(fetchedTask._id).toBe(task._id);
        
        response = await api.deleteTask(task._id);
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
    });

    test('READ ALL', async () => {
        const text = generateRandomText();
        const date = generateRandomDate();
        let response = await api.createTask(text, date);
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
        let task = await response.json();
        
        response = await api.readAllTasks();
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
        let tasks = await response.json();
        
        const fetchedTask = tasks.find(t => t._id === task._id);
        expect(fetchedTask).toBeDefined();
        
        expect(fetchedTask.text).toBe(text);
        expect(fetchedTask.date).toBe(date);
        expect(fetchedTask.done).toBe(false);
        expect(fetchedTask._id).toBe(task._id);
        
        response = await api.deleteTask(task._id);
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
    });

    test('UPDATE ONE', async () => {
      // Step 1: Create a task
      const createResponse = await api.createTask('Test task', new Date().toISOString());
      expect(createResponse.ok).toBe(true);
  
      const createdTask = await createResponse.json();
      expect(createdTask).toBeDefined();
      expect(createdTask.text).toBe('Test task');
      expect(createdTask.done).toBe(false);
  
      const taskId = createdTask._id;
  
      // Step 2: Update the task - setting done to true
      const updateResponse = await api.updateTask(taskId, true);
      expect(updateResponse.ok).toBe(true);
  
      // Step 3: Read the task
      const readResponse = await api.readTask(taskId);
      expect(readResponse.ok).toBe(true);
  
      const updatedTask = await readResponse.json();
  
      // Step 4: Ensure text, date, and done are all correct
      expect(updatedTask).toBeDefined();
      expect(updatedTask.text).toBe(createdTask.text);
      expect(updatedTask.date).toBe(createdTask.date);
      expect(updatedTask.done).toBe(true);
  
      // Step 5: Delete the task
      const deleteResponse = await api.deleteTask(taskId);
      expect(deleteResponse.ok).toBe(true);
  
      // Verify deletion
      const checkDeletedResponse = await api.readTask(taskId);
      expect(checkDeletedResponse.ok).toBe(false);
      expect(checkDeletedResponse.status).toBe(404);
  });
  
    test('DELETE ONE', async () => {
        const text = generateRandomText();
        const date = generateRandomDate();
        let response = await api.createTask(text, date);
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
        let task = await response.json();
        
        response = await api.deleteTask(task._id);
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
        
        response = await api.readTask(task._id);
        expect(response.ok).toBe(false);
    });

    test('READ USER', async () => {
        let response = await api.readCurrentUser();
        
        if (!response.ok) {
            await response.text();
        }
        
        expect(response.ok).toBe(true);
        let user = await response.json();
        
        expect(user).toHaveProperty('id');
        expect(user).toHaveProperty('userName');
        expect(user).toHaveProperty('email');
    });

    test('READ ONE NONEXISTENT', async () => {
        const nonExistentTaskId = 'random-nonexistent-id';
        let response = await api.readTask(nonExistentTaskId);
        
        if (response.ok) {
            await response.json();
        }
        
        expect(response.ok).toBe(false);
    });

    test('DELETE NONEXISTENT', async () => {
        const nonExistentTaskId = 'random-nonexistent-id';
        let response = await api.deleteTask(nonExistentTaskId);
        
        if (response.ok) {
            await response.json();
        }
        
        expect(response.ok).toBe(false);
    });

    test('UPDATE NONEXISTENT', async () => {
        const nonExistentTaskId = 'random-nonexistent-id';
        let response = await api.updateTask(nonExistentTaskId, true);
        
        if (response.ok) {
            await response.json();
        }
        
        expect(response.ok).toBe(false);
    });

    test('READ ALL INVALID COOKIE', async () => {
        const invalidApi = new API(process.env.BASE_URL, 'invalid-cookie', 'invalid-cookie-value', process.env.ORIGIN);
        let response = await invalidApi.readAllTasks();
        
        if (response.ok) {
            await response.json();
        }
        
        expect(response.ok).toBe(false);
    });

    test('CREATE NOT ENOUGH DATA', async () => {
      let response = await api.createTask('', generateRandomDate());
      
      if (response.ok) {
          await response.json();
      }
      
      expect(response.ok).toBe(false); 
  
      response = await api.createTask(generateRandomText(), '');
      
      if (response.ok) {
          await response.json();
      }
      
      expect(response.ok).toBe(false);
  
      const task1 = generateRandomText();
      const date1 = generateRandomDate();
      response = await api.createTask({ txt: task1, dt: date1 });
      
      if (response.ok) {
          await response.json();
      }
      
      expect(response.ok).toBe(false);
    });

  /*  test('UPDATE TASK WITH MISSING DATA', async () => {
        // 1. Create a task first (to ensure a task exists to update)
        const taskText = generateRandomText();
        const taskDate = generateRandomDate();
        let createResponse = await api.createTask(taskText, taskDate);
        
        // If task creation fails, log it
        if (!createResponse.ok) {
            console.error('CREATE failed in UPDATE TASK WITH MISSING DATA test:', createResponse.status, createResponse.statusText);
            console.error(await createResponse.text);
        }
        
        expect(createResponse.ok).toBe(true);
        const task = await createResponse.json();
        const taskId = task._id;
    
        // 2. Attempt to update the task with missing "text" value.
        let updateResponse = await api.updateTask(taskId, '', taskDate);  // Empty text
        
        // Log if the test fails
        if (updateResponse.ok) {
            console.error('UPDATE with empty text unexpectedly succeeded');
            console.error(await updateResponse.json());
        }
        
        expect(updateResponse.ok).toBe(false);
    
        // 3. Attempt to update the task with missing "date" value.
        updateResponse = await api.updateTask(taskId, taskText, '');  // Empty date
        
        // Log if the test fails
        if (updateResponse.ok) {
            console.error('UPDATE with empty date unexpectedly succeeded');
            console.error(await updateResponse.json());
        }
        
        expect(updateResponse.ok).toBe(false);
        
        // Clean up - delete the task we created
        let deleteResponse = await api.deleteTask(taskId);
        
        if (!deleteResponse.ok) {
            console.error('DELETE failed in UPDATE TASK WITH MISSING DATA test:', deleteResponse.status, deleteResponse.statusText);
            console.error(await deleteResponse.text);
        }
    });

    test('GOOGLE AUTH REDIRECT', async () => {
      // 1. Call the Google auth endpoint
      let response = await fetch(`${process.env.BASE_URL}/api/v1/auth/google`, {
          method: 'GET',
          redirect: 'manual', // Prevent automatic following of redirect
          headers: {
              'Cookie': `${process.env.COOKIE_NAME}=${process.env.COOKIE_VALUE}`
          }
      });

      // 2. Check for 302 status, log detailed error if not
      if (response.status !== 302) {
          const errorText = await response.text();
          const headers = Object.fromEntries(response.headers.entries());
          console.error(`Unexpected status: ${response.status}`);
          console.error(`Response body: ${errorText}`);
          console.error(`Response headers: ${JSON.stringify(headers, null, 2)}`);
      }
      expect(response.status).toBe(302);

      // 3. Get and validate the redirect location
      const redirectUrl = response.headers.get('location');
      expect(redirectUrl).toBeDefined();

      // 4. Check that it's a Google auth URL with expected parameters
      const url = new URL(redirectUrl);
      expect(url.hostname).toBe('accounts.google.com');
      expect(url.pathname).toMatch(/\/o\/oauth2\/v2\/auth/);
      
      // 5. Validate required query parameters are present
      const params = new URLSearchParams(url.search);
      expect(params.has('client_id')).toBe(true);
      expect(params.has('redirect_uri')).toBe(true);
      expect(params.has('response_type')).toBe(true);
      expect(params.has('scope')).toBe(true);

      // 6. Basic validation of parameter values
      expect(params.get('response_type')).toBe('code');
      expect(params.get('scope')).toContain('email');
  }); */

});
