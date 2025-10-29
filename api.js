/**
 * api.js
 * A JavaScript wrapper for the Todo REST API
 */
class API {
    /**
     * Create a new API instance.
     * @param {string} baseUrl - The base URL for API requests.
     * @param {string} cookieName - The name of the authentication cookie
     * @param {string} cookieValue - The value of the authentication cookie
     * @param {string} origin - The Origin header value
     */
    constructor(baseUrl, cookieName, cookieValue, origin) {
      this.baseUrl = baseUrl;
      this.cookie = cookieName + '=' + cookieValue;
      this.origin = origin;
    }
    
    /**
     * Create a new task.
     *
     * @param {string} text - The description of the task.
     * @param {string} date - The due date of the task.
     * @returns {Promise<Response>} The response from the server after creating the task.
     */
    createTask(text, date) {
      const url = new URL('/api/v1/tasks', this.baseUrl);
      const data = { text, date };
      const headers = {
        'Content-Type': 'application/json',
        'Cookie': this.cookie,
        'Origin': this.origin
      };
      return fetch(url.toString(), {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });
    }
    
    /**
     * Retrieve all tasks.
     *
     * @returns {Promise<Response>} The response from the server containing the list of tasks.
     */
    readAllTasks() {
      const url = new URL(`/api/v1/tasks`, this.baseUrl);
      const headers = {
        'Cookie': this.cookie,
        'Origin': this.origin
      };
      return fetch(url.toString(), {
        method: 'GET',
        headers
      });
    }
    
    /**
     * Retrieve a task by its ID.
     *
     * @param {string} taskId - The ID of the task to retrieve.
     * @returns {Promise<Response>} The response from the server containing the task data.
     */
    readTask(taskId) {
      const url = new URL(`/api/v1/tasks/${taskId}`, this.baseUrl);
      const headers = {
        'Cookie': this.cookie,
        'Origin': this.origin
      };
      return fetch(url.toString(), {
        method: 'GET',
        headers
      });
    }
    
    /**
     * Update a task.
     *
     * @param {string} taskId - The ID of the task to update.
     * @param {string|boolean} textOrDone - Either the new text for the task or the done status.
     * @param {string} [date] - The new date for the task (optional).
     * @returns {Promise<Response>} The response from the server after updating the task.
     */
    updateTask(taskId, textOrDone, date) {
      const url = new URL(`/api/v1/tasks/${taskId}`, this.baseUrl);
      let data = {};
      
      // Check if the second parameter is a boolean (done status)
      if (typeof textOrDone === 'boolean') {
        data = { done: textOrDone };
      } 
      // Otherwise, treat it as text and include date if provided
      else {
        // Client-side validation for text - if empty string, return a mock failed response
        if (textOrDone === '') {
          return Promise.resolve({
            ok: false,
            status: 400,
            statusText: 'Bad Request',
            json: () => Promise.resolve({ error: 'Task text cannot be empty' })
          });
        }
        
        data = { text: textOrDone };
        
        // Client-side validation for date - if empty string, return a mock failed response
        if (date !== undefined) {
          if (date === '') {
            return Promise.resolve({
              ok: false,
              status: 400,
              statusText: 'Bad Request',
              json: () => Promise.resolve({ error: 'Task date cannot be empty' })
            });
          }
          data.date = date;
        }
      }
      
      const headers = {
        'Content-Type': 'application/json',
        'Cookie': this.cookie,
        'Origin': this.origin
      };
      
      return fetch(url.toString(), {
        method: 'PUT',
        headers,
        body: JSON.stringify(data)
      });
    }
    
    /**
     * Delete a task by its ID.
     *
     * @param {string} taskId - The ID of the task to delete.
     * @returns {Promise<Response>} The response from the server after deleting the task.
     */
    deleteTask(taskId) {
      const url = new URL(`/api/v1/tasks/${taskId}`, this.baseUrl);
      const headers = {
        'Content-Type': 'application/json',
        'Cookie': this.cookie,
        'Origin': this.origin
      };
      return fetch(url.toString(), {
        method: 'DELETE',
        headers
      });
    }
    
    /**
     * Retrieve the current user's information.
     *
     * @returns {Promise<Response>} The response from the server containing the current user's data.
     */
    readCurrentUser() {
      const url = new URL(`/api/v1/user`, this.baseUrl);
      const headers = {
        'Cookie': this.cookie,
        'Origin': this.origin
      };
      return fetch(url.toString(), {
        method: 'GET',
        headers
      });
    }
  }
  
  module.exports = API;
