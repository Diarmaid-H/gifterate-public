//This file contains schemas for registering, logging in, and updating account details.

import Joi from 'joi';
import sanitizeHtml from "sanitize-html";


const sanitize = (value, helpers) => {
    if (typeof value !== "string") return helpers.error("string.base");
    const clean = sanitizeHtml(value, { //using the sanitize-HTML library, it strips out any HTML tags or attributes from the input.
        allowedTags: [],
        allowedAttributes: {},
    });
    if (clean !== value) { //If the sanitized version is different from the original, reject the value and return the error.
        return helpers.error("string.invalid", { value });
    }
    return clean;
};

export const registerSchema = Joi.object({
    user_name: Joi.string()
        .trim()
        .min(2)
        .max(40)
        .regex(/^[a-zA-Z'-]+$/)
        .custom(sanitize)
        .required()
        .messages({
            "string.base": "First name must be valid",
            "string.empty": "First name is required",
            "string.min": "First name must be at least 2 characters",
            "string.max": "First name must be less than 50 characters",
            "string.pattern.base": "First name can only include letters, hyphens, and apostrophes",
            "string.invalid": "First name contains invalid characters",
        }),

    user_email: Joi.string()
        .trim()
        .regex(/^\S+@\S+\.\S+$/)
        .email({ tlds: { allow: false }})
        .lowercase()
        .min(5)
        .max(150)
        .required()
        .messages({
            "string.pattern.base": "Please enter a valid email address.",
            "string.base": "Please enter a valid email address.",
            "string.email": "Please enter a valid email address.",
            "string.empty": "Email is required.",
            "string.min": "Email must be at least 5 characters long.",
            "string.max": "Email cannot be longer than 150 characters.",
        }),
    
    user_password: Joi.string()
        .trim()
        .min(8)
        .max(64)
        .pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/,
            "complexity"
        )
        .required()
        .messages({
            "string.pattern.name": "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
            "string.min": "Password must be at least 8 characters long.",
            "string.max": "Password cannot be longer than 64 characters.",
            "string.empty": "Password is required.",
        }),
});

export const loginSchema = Joi.object({
    user_email: Joi.string()
        .email({ tlds: { allow: false } })
        .trim()
        .lowercase()
        .required()
        .messages({
            "string.base": "Please enter a valid email address.",
            "string.email": "Please enter a valid email address.",
            "string.empty": "Email is required.",
        }),

    user_password: Joi.string()
        .trim()
        .min(8)
        .max(64)
        .required()
        .messages({
            "string.base": "Please enter a valid password.",
            "string.min": "Password must be at least 8 characters long.",
            "string.max": "Password cannot be longer than 64 characters.",
            "string.empty": "Password is required.",
        }),
});

export const forgotPasswordSchema = Joi.object({
    user_email: Joi.string()
        .email({ tlds: { allow: false } })
        .trim()
        .lowercase()
        .min(5)
        .max(150)
        .required()
        .messages({
            "string.base": "Please enter a valid email address.",
            "string.email": "Please enter a valid email address.",
            "string.empty": "Email is required.",
        }),
});

export const resetPasswordSchema = Joi.object({
    newPassword: Joi.string()
        .trim()
        .min(8)
        .max(64)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/, "complexity")
        .required()
        .messages({
            "string.pattern.name": "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
            "string.min": "Password must be at least 8 characters long.",
            "string.max": "Password cannot be longer than 64 characters.",
            "string.empty": "Password is required.",
        }),
});

export const emailUpdateSchema = Joi.object({
    user_email: Joi.string()
        .trim()
        .regex(/^\S+@\S+\.\S+$/)
        .email({ tlds: { allow: false } })
        .lowercase()
        .min(5)
        .max(150)
        .required()
        .messages({
            "string.base": "Please enter a valid email address.",
            "string.email": "Please enter a valid email address.",
            "string.empty": "Email is required.",
            "string.min": "Email must be at least 5 characters long.",
            "string.max": "Email cannot be longer than 150 characters.",
        }),
});

export const nameUpdateSchema = Joi.object({
    user_name: Joi.string()
        .trim()
        .empty("")
        .min(2)
        .max(40)
        .regex(/^[a-zA-Z'-]+$/)
        .custom(sanitize)
        .required()
        .messages({
            "string.base": "Name must be valid",
            "string.empty": "Name is required",
            "string.min": "Name must be at least 2 characters",
            "string.max": "Name must be less than 50 characters",
            "string.pattern.base": "Name can only include letters, hyphens, and apostrophes",
            "string.invalid": "Name contains invalid characters",
        }),
});

export const passwordUpdateSchema = Joi.object({

    currentPassword: Joi.string()
        .trim()
        .min(8)
        .max(64)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/, "complexity")
        .required()
        .messages({
            "string.base": "Please enter your current password.",
            "string.min": "Password must be at least 8 characters long.",
            "string.max": "Password cannot be longer than 64 characters.",
            "string.empty": "Password is required.",
            "string.pattern.name": "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
        }),

    newPassword: Joi.string()
        .trim()
        .min(8)
        .max(64)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/, "complexity")
        .required()
        .messages({
            "string.base": "Please enter a valid new password.",
            "string.min": "Password must be at least 8 characters long.",
            "string.max": "Password cannot be longer than 64 characters.",
            "string.empty": "Password is required.",
            "string.pattern.name": "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
        }),
});