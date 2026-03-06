import { STATUS } from "../enums/status-enum.js";
import { Transactions } from "../models/Transactions.js";
import { createTransactionValidation } from "../models/validations/transaction.validation.js";
import { generateCode, getTransactionId } from "../services/codeGenerator.js";

export default {
  create: async (req, res, next) => {
    try {
      console.log("Request Body:", req.body); // Log the entire request body for debugging
      const payload = {
        user: req.body.user,
        onBehalfOf: req.body.onBehalfOf,
        transactionBy: req.body.transactionBy,
        amount: req.body.amount,
        currency: req.body.currency,
        purposeCode: req.body.purposeCode,
        feeConfig: req.body.feeConfig,
        metadata: req.body.metadata,
      };

      console.log("Request payload:", payload); // Log the entire request body for debugging
      const { error, value } = createTransactionValidation.validate(payload, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        return res.status(400).json({ success: false, msg: "Validation error", details: error.details });
      }

      let transaction = { ...value };
      transaction.transactionId = getTransactionId();
      transaction.referenceId = generateCode("MREF", 10);

      transaction = new Transactions(transaction);
      const savedTransaction = await transaction.save();

      res.status(200).json({
        success: true,
        msg: "Transaction Initiated Successfully!",
        content: savedTransaction,
      });
    } catch (err) {
      next(err);
    }
  },
  list: async (req, res, next) => {
    try {
      const query = req.query;
      const { populate } = req.body;

      // pagination query
      const page = parseInt(query.page) || 0;
      const size = parseInt(query.size) || 10;
      const skip = page * size;

      // apply filters, if found in query
      const filters = {};
      if (query.status) filters.status = query.status;
      if (query.currency) filters.currency = query.currency;
      if (query.user) filters.user = query.user;
      if (query.transactionBy) filters.transactionBy = query.transactionBy;
      if (query.onBehalfOf) filters.onBehalfOf = query.onBehalfOf;

      if (query.transactionId)
        filters.transactionId = {
          $regex: new RegExp(query.transactionId, "i"),
        };

      // find operation based on filters
      const result = await Transactions.find(filters).populate(populate).sort({ updatedAt: 1 }).skip(skip).limit(size);

      const totalItems = await Transactions.countDocuments(filters);

      return res.status(200).json({
        success: true,
        content: result,
        pagination: {
          totalItems: totalItems,
          totalPages: Math.ceil(totalItems / size),
          currentPage: page,
          pageSize: size,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  cancel: async (req, res, next) => {
    try {
      const { id } = req.params;
      const transaction = await Transactions.findOne({ _id: id, cancelled: false });

      if (!transaction)
        return res.status(400).json({
          msg: "Transaction Not Found",
          success: false,
          transaction,
        });

      if (transaction.status !== STATUS.PENDING)
        return res.status(400).json({
          msg: "Transaction Cannot be Cancelled!",
          success: false,
        });

      await Transactions.deleteOne({
        _id: transaction._id,
      });

      res.status(200).json({
        success: true,
        msg: "Transaction Cancelled!",
      });
    } catch (err) {
      next(err);
    }
  },
  updateStatus: async (req, res, next) => {
    try {
      const { status, transactionId } = req.body;

      // check if client is present
      const transaction = await Transactions.findById(transactionId);
      if (!transaction)
        return res.status(400).json({
          msg: "transaction not found",
          success: false,
        });

      if (transaction.status === STATUS.APPROVED || transaction.status === STATUS.REJECTED)
        return res.status(400).json({
          msg: "Transaction Already Processed!",
          success: false,
        });

      await Transactions.updateOne(
        {
          _id: transaction._id,
        },
        {
          status: status,
        },
      );

      res.status(200).json({
        success: true,
        msg: "Transaction Status updated!",
      });
    } catch (err) {
      next(err);
    }
  },
};
