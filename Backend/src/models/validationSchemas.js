import Joi from "joi";

export const registerSchema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
});

export const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

export const serviceSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    url: Joi.string().uri().required(),
    expectedSLA: Joi.number().min(0).max(100).default(99.9)
});
