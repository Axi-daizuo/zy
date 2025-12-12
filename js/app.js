(function (window) {
  var USER_KEY = "lf_users";
  var CURRENT_USER_KEY = "lf_currentUser";
  var ITEMS_KEY = "lf_items";
  var NOTICES_KEY = "lf_notices";
  var ACTIVITIES_KEY = "lf_activities";

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getUsers() {
    return readJson(USER_KEY, []);
  }

  function saveUsers(users) {
    writeJson(USER_KEY, users || []);
  }

  function registerUser(username, password) {
    username = (username || "").trim();
    password = (password || "").trim();
    if (!username || !password) {
      throw new Error("Username and password are required.");
    }
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].username === username) {
        throw new Error("This username is already taken.");
      }
    }
    var now = new Date().toISOString();
    var user = {
      id: Date.now(),
      username: username,
      password: password,
      role: "admin",
      createdAt: now
    };
    users.push(user);
    saveUsers(users);
    return user;
  }

  function getCurrentUser() {
    return readJson(CURRENT_USER_KEY, null);
  }

  function setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(CURRENT_USER_KEY);
    } else {
      writeJson(CURRENT_USER_KEY, user);
    }
  }

  function login(username, password) {
    username = (username || "").trim();
    password = (password || "").trim();
    if (!username || !password) {
      throw new Error("Username and password are required.");
    }
    var users = getUsers();
    var found = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].username === username && users[i].password === password) {
        found = users[i];
        break;
      }
    }
    if (!found) {
      throw new Error("Invalid username or password.");
    }
    setCurrentUser(found);
    return found;
  }

  function logout() {
    setCurrentUser(null);
  }

  function isAuthenticated() {
    return !!getCurrentUser();
  }

  function getQueryParam(name) {
    var search = window.location.search || "";
    if (!search) return null;
    var params = search.substring(1).split("&");
    for (var i = 0; i < params.length; i++) {
      var pair = params[i].split("=");
      if (decodeURIComponent(pair[0]) === name) {
        return pair.length > 1 ? decodeURIComponent(pair[1]) : "";
      }
    }
    return null;
  }

  function requireAuth(redirectTo) {
    if (isAuthenticated()) return;
    var target = redirectTo || window.location.pathname.split("/").pop() || "admin.html";
    window.location.href = "login.html?redirect=" + encodeURIComponent(target);
  }

  function handlePostLoginRedirect() {
    var redirect = getQueryParam("redirect");
    if (redirect) {
      window.location.href = redirect;
    } else {
      window.location.href = "admin.html";
    }
  }

  function getItems() {
    return readJson(ITEMS_KEY, []);
  }

  function saveItems(items) {
    writeJson(ITEMS_KEY, items || []);
  }

  function ensureSeedItems() {
    var existing = readJson(ITEMS_KEY, null);
    if (existing && existing.length) return;
    var now = new Date().toISOString().slice(0, 10);
    var seed = [
      {
        id: Date.now(),
        title: "Black Backpack",
        category: "Bag",
        location: "Library, 2nd Floor",
        dateLost: now,
        status: "Found",
        contact: "campus-security@example.com",
        description: "Black backpack found near the group study area.",
        createdAt: now,
        createdBy: "system"
      },
      {
        id: Date.now() + 1,
        title: "Silver Laptop",
        category: "Electronics",
        location: "Engineering Building, Room 305",
        dateLost: now,
        status: "Lost",
        contact: "it-helpdesk@example.com",
        description: "Student reported a missing 14-inch silver laptop.",
        createdAt: now,
        createdBy: "system"
      }
    ];
    saveItems(seed);
  }

  function getNotices() {
    return readJson(NOTICES_KEY, []);
  }

  function saveNotices(notices) {
    writeJson(NOTICES_KEY, notices || []);
  }

  function ensureSeedNotices() {
    var existing = readJson(NOTICES_KEY, null);
    if (existing && existing.length) return;
    var nowFull = new Date().toISOString().replace("T", " ").slice(0, 16);
    var seed = [
      {
        id: Date.now(),
        title: "Welcome back to campus",
        content: "Please pay attention to the latest campus announcements posted here.",
        publishTime: nowFull,
        createdAt: nowFull,
        createdBy: "system"
      }
    ];
    saveNotices(seed);
  }

  function getActivities() {
    return readJson(ACTIVITIES_KEY, []);
  }

  function saveActivities(activities) {
    writeJson(ACTIVITIES_KEY, activities || []);
  }

  function ensureSeedActivities() {
    var existing = readJson(ACTIVITIES_KEY, null);
    if (existing && existing.length) return;
    var nowFull = new Date().toISOString().replace("T", " ").slice(0, 16);
    var seed = [
      {
        id: Date.now(),
        title: "Welcome week fair",
        content: "Visit the campus welcome fair to learn about clubs and activities.",
        time: nowFull,
        imageName: "",
        imageData: "",
        createdAt: nowFull,
        createdBy: "system"
      }
    ];
    saveActivities(seed);
  }

  function addItem(data) {
    var items = getItems();
    var id = Date.now();
    var today = new Date().toISOString().slice(0, 10);
    var item = {
      id: id,
      title: (data.title || "").trim(),
      category: (data.category || "").trim(),
      location: (data.location || "").trim(),
      dateLost: data.dateLost || today,
      status: data.status || "Lost",
      contact: (data.contact || "").trim(),
      description: (data.description || "").trim(),
      imageName: (data.imageName || "").trim(),
      imageData: data.imageData || "",
      createdAt: today,
      createdBy: getCurrentUser() ? getCurrentUser().username : "system"
    };
    items.push(item);
    saveItems(items);
    return item;
  }

  function updateItem(id, data) {
    var items = getItems();
    for (var i = 0; i < items.length; i++) {
      if (String(items[i].id) === String(id)) {
        items[i].title = (data.title || "").trim();
        items[i].category = (data.category || "").trim();
        items[i].location = (data.location || "").trim();
        items[i].dateLost = data.dateLost || items[i].dateLost;
        items[i].status = data.status || items[i].status;
        items[i].contact = (data.contact || "").trim();
        items[i].description = (data.description || "").trim();
        items[i].imageName = typeof data.imageName === "string" ? data.imageName.trim() : (items[i].imageName || "");
        items[i].imageData = typeof data.imageData === "string" && data.imageData ? data.imageData : (items[i].imageData || "");
        break;
      }
    }
    saveItems(items);
  }

  function deleteItem(id) {
    var items = getItems();
    var next = [];
    for (var i = 0; i < items.length; i++) {
      if (String(items[i].id) !== String(id)) {
        next.push(items[i]);
      }
    }
    saveItems(next);
  }

  function addNotice(data) {
    var notices = getNotices();
    var id = Date.now();
    var nowFull = new Date().toISOString().replace("T", " ").slice(0, 16);
    var notice = {
      id: id,
      title: (data.title || "").trim(),
      content: (data.content || "").trim(),
      publishTime: (data.publishTime || nowFull).trim(),
      createdAt: nowFull,
      createdBy: getCurrentUser() ? getCurrentUser().username : "system"
    };
    notices.push(notice);
    saveNotices(notices);
    return notice;
  }

  function updateNotice(id, data) {
    var notices = getNotices();
    for (var i = 0; i < notices.length; i++) {
      if (String(notices[i].id) === String(id)) {
        notices[i].title = (data.title || "").trim();
        notices[i].content = (data.content || "").trim();
        notices[i].publishTime = (data.publishTime || notices[i].publishTime || "").trim();
        break;
      }
    }
    saveNotices(notices);
  }

  function deleteNotice(id) {
    var notices = getNotices();
    var next = [];
    for (var i = 0; i < notices.length; i++) {
      if (String(notices[i].id) !== String(id)) {
        next.push(notices[i]);
      }
    }
    saveNotices(next);
  }

  function getActivitiesSafe() {
    return getActivities();
  }

  function addActivity(data) {
    var activities = getActivities();
    var id = Date.now();
    var nowFull = new Date().toISOString().replace("T", " ").slice(0, 16);
    var activity = {
      id: id,
      title: (data.title || "").trim(),
      content: (data.content || "").trim(),
      time: (data.time || nowFull).trim(),
      imageName: (data.imageName || "").trim(),
      imageData: data.imageData || "",
      createdAt: nowFull,
      createdBy: getCurrentUser() ? getCurrentUser().username : "system"
    };
    activities.push(activity);
    saveActivities(activities);
    return activity;
  }

  function updateActivity(id, data) {
    var activities = getActivities();
    for (var i = 0; i < activities.length; i++) {
      if (String(activities[i].id) === String(id)) {
        activities[i].title = (data.title || "").trim();
        activities[i].content = (data.content || "").trim();
        activities[i].time = (data.time || activities[i].time || "").trim();
        activities[i].imageName = typeof data.imageName === "string" ? data.imageName.trim() : (activities[i].imageName || "");
        activities[i].imageData = typeof data.imageData === "string" && data.imageData ? data.imageData : (activities[i].imageData || "");
        break;
      }
    }
    saveActivities(activities);
  }

  function deleteActivity(id) {
    var activities = getActivities();
    var next = [];
    for (var i = 0; i < activities.length; i++) {
      if (String(activities[i].id) !== String(id)) {
        next.push(activities[i]);
      }
    }
    saveActivities(next);
  }

  window.LFApp = {
    getUsers: getUsers,
    saveUsers: saveUsers,
    registerUser: registerUser,
    login: login,
    logout: logout,
    getCurrentUser: getCurrentUser,
    isAuthenticated: isAuthenticated,
    requireAuth: requireAuth,
    handlePostLoginRedirect: handlePostLoginRedirect,
    getItems: getItems,
    saveItems: saveItems,
    ensureSeedItems: ensureSeedItems,
    addItem: addItem,
    updateItem: updateItem,
    deleteItem: deleteItem,
    getNotices: getNotices,
    saveNotices: saveNotices,
    ensureSeedNotices: ensureSeedNotices,
    addNotice: addNotice,
    updateNotice: updateNotice,
    deleteNotice: deleteNotice,
    getActivities: getActivitiesSafe,
    saveActivities: saveActivities,
    ensureSeedActivities: ensureSeedActivities,
    addActivity: addActivity,
    updateActivity: updateActivity,
    deleteActivity: deleteActivity
  };
})(window);
