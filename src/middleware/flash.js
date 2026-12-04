// Store temporary messages in the session
const flashMiddleware = (req, res, next) => {
  let sessionNeedsSave = false;

  // Save flash messages before redirecting
  const originalRedirect = res.redirect.bind(res);

  res.redirect = (...args) => {
    // Save newly added messages before the redirect starts a new request.
    if (sessionNeedsSave && req.session) {
      req.session.save(() => {
        originalRedirect(...args);
      });
    } else {
      originalRedirect(...args);
    }
  };

  // Set or retrieve flash messages
  req.flash = (type, message) => {
    // Provide an empty message structure when sessions are unavailable.
    if (!req.session) {
      return type && message
        ? undefined
        : { success: [], error: [], warning: [], info: [] };
    }

    if (!req.session.flash) {
      req.session.flash = {
        success: [],
        error: [],
        warning: [],
        info: [],
      };
    }

    // Store a message
    if (type && message) {
      if (!req.session.flash[type]) {
        req.session.flash[type] = [];
      }

      req.session.flash[type].push(message);
      sessionNeedsSave = true;
      return;
    }

    // Retrieve one message type
    if (type) {
      const message = req.session.flash[type] || [];
      req.session.flash[type] = [];
      return message;
    }

    // Retrieve all message types
    // Clear the stored messages after copying them for the current response.
    const messages = req.session.flash;

    req.session.flash = {
      success: [],
      error: [],
      warning: [],
      info: [],
    };

    return messages;
  };

  next();
};

// Make flash messages available to EJS templates
const flashLocals = (req, res, next) => {
    res.locals.flash = req.flash;
    next();
};

// Run the flash middleware functions in order
const flash = (req, res, next) => {
    flashMiddleware(req, res, () => {
        flashLocals(req, res, next);
    });
};

export default flash;
