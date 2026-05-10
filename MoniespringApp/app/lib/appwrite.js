
// lib/appwrite.js
import { Client, Account, Databases, Functions, Storage } from "appwrite";
import { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID } from "@env"; 

// Setup client
const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

// Init Appwrite services
const account = new Account(client);
const databases = new Databases(client);
const functions = new Functions(client);
const storage = new Storage(client); 


export { client, account, databases, functions, storage };
