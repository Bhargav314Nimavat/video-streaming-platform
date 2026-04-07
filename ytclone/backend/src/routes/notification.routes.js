import { Router } from "express";
import {
    getNotifications,
    markAsRead,
    deleteNotification,
    clearAllNotifications
} from "../controllers/notification.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(verifyJWT); // Secure all notification routes

router.route("/")
    .get(getNotifications)
    .delete(clearAllNotifications);

router.route("/:notificationId")
    .patch(markAsRead)
    .delete(deleteNotification);

export default router;
