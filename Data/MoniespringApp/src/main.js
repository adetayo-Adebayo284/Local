module.exports = async function (req, res) {
  const dbId = process.env.APPWRITE_DATABASE_ID;
  const usersCol = process.env.APPWRITE_USERS_COLLECTION_ID;

  res.json({
    message: "ENV variables loaded ",
    dbId,
    usersCol,
  });
};
