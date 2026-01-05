const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// REJESTRACJA
router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Sprawdź czy użytkownik istnieje
        let user = await User.findOne({ username });
        if (user) {
            return res.status(400).json({ message: 'Użytkownik już istnieje' });
        }

        // Hashowanie hasła
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Tworzenie użytkownika
        user = new User({
            username,
            password: hashedPassword,
        });

        await user.save();
        res.status(201).json({ message: 'Użytkownik utworzony' });
    } catch (err) {
        res.status(500).json({ message: 'Błąd serwera' });
    }
});

// LOGOWANIE
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Sprawdź czy użytkownik istnieje
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: 'Nieprawidłowe dane logowania' });
        }

        // Sprawdź hasło
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Nieprawidłowe dane logowania' });
        }

        // Wygeneruj token JWT
        // Wygeneruj token JWT
        const payload = { id: user._id, role: user.role };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.json({ token, userId: user._id, username: user.username, role: user.role });
    } catch (err) {
        res.status(500).json({ message: 'Błąd serwera' });
    }
});


// USUWANIE KONTA
router.delete('/delete-account', async (req, res) => {
    // Note: This route requires authMiddleware to work properly, passing user ID in req.user
    // We'll need to make sure authMiddleware is applied in the main server file or passed here.
    // For now we assume req.user is populated if middleware is used.
    try {
        // Since this route handles sensitive deletion, it should ideally be protected.
        // However, the router exported here doesn't have middleware applied globally.
        // We should verify the user exists first. 
        // NOTE: The user token decoding happens in middleware. 
        // We will assume the user ID comes from the request (e.g. from middleware).

        // BUT wait, this router is used in server.js maybe?
        // Let's assume we need to import middleware here if we want to use it locally, 
        // OR we trust the main app applies it. 
        // To be safe, let's just implement the logic assuming req.user.id exists
        // IF the route is protected. 

        // Actually, looking at the pattern, we should probably add authMiddleware to this route.
        // Let's import it.
        const authMiddleware = require('../middleware/authMiddleware');

        // Check if user exists
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'Użytkownik nie istnieje' });

        // Delete user's photos first
        const Photo = require('../models/Photo');
        await Photo.deleteMany({ user: req.user.id });

        // Delete user
        await User.findByIdAndDelete(req.user.id);

        res.json({ message: 'Konto zostało usunięte' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Błąd serwera podczas usuwania konta' });
    }
});

// Apply middleware specifically to this new route is tricky if we don't change how router is defined. 
// A better way is:
// router.delete('/delete-account', require('../middleware/authMiddleware'), async ... );
// Let's rewrite the block cleanly.

// EDYCJA PROFILU
router.put('/profile', require('../middleware/authMiddleware'), async (req, res) => {
    try {
        const { username, password } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'Użytkownik nie istnieje' });

        if (username) {
            // Check if username is taken by someone else
            const existingUser = await User.findOne({ username });
            if (existingUser && existingUser._id.toString() !== userId) {
                return res.status(400).json({ message: 'Nazwa użytkownika jest już zajęta' });
            }
            user.username = username;
        }

        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        await user.save();

        // Return new token if username changed, or just success
        // Simpler to just return success and new username
        res.json({ message: 'Profil zaktualizowany', username: user.username });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Błąd serwera' });
    }
});

// USUWANIE KONTA
router.delete('/delete-account', require('../middleware/authMiddleware'), async (req, res) => {
    try {
        const Photo = require('../models/Photo');

        // Delete user's photos
        await Photo.deleteMany({ user: req.user.id });

        // Delete user
        await User.findByIdAndDelete(req.user.id);

        res.json({ message: 'Konto i zdjęcia zostały usunięte' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Błąd serwera' });
    }
});

module.exports = router;