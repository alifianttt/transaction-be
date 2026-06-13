const { z } = require('zod');

const loginSchema = z.object({
  username: z.string({ required_error: 'Username wajib diisi' })
    .trim()
    .min(1, 'Username wajib diisi'),
  password: z.string({ required_error: 'Password wajib diisi' })
    .min(1, 'Password wajib diisi'),
});

const PRODUCT_TYPES = ['Oli', 'Tambal Ban', 'Asuransi'];
const PAYMENT_TYPES = ['Gopay', 'e-money', 'Shopee', 'Cash'];

const transactionSchema = z.object({
  tanggal_transaksi: z.union([z.string(), z.date()], {
    required_error: 'Tanggal transaksi wajib diisi',
    invalid_type_error: 'Tanggal transaksi wajib diisi',
  })
    .refine((val) => String(val).trim().length > 0, { message: 'Tanggal transaksi wajib diisi' })
    .transform((val) => new Date(val))
    .refine((date) => !isNaN(date.getTime()), { message: 'Format tanggal transaksi tidak valid' }),
  jenis_produk: z.enum(PRODUCT_TYPES, {
    errorMap: (issue, ctx) => {
      if (issue.code === 'invalid_type' && ctx.data === undefined) {
        return { message: 'Jenis produk wajib dipilih' };
      }
      return { message: `Jenis produk tidak valid. Pilihan: ${PRODUCT_TYPES.join(', ')}` };
    },
  }),
  quantitas: z.coerce.number({
    required_error: 'Quantitas wajib diisi',
    invalid_type_error: 'Quantitas harus berupa angka',
  }).int('Quantitas harus berupa bilangan bulat')
    .min(1, 'Quantitas harus minimal 1'),
  tipe_pembayaran: z.enum(PAYMENT_TYPES, {
    errorMap: (issue, ctx) => {
      if (issue.code === 'invalid_type' && ctx.data === undefined) {
        return { message: 'Tipe pembayaran wajib dipilih' };
      }
      return { message: `Tipe pembayaran tidak valid. Pilihan: ${PAYMENT_TYPES.join(', ')}` };
    },
  }),
});

const idParamSchema = z.object({
  id: z.coerce.number({ invalid_type_error: 'ID harus berupa angka' })
    .int('ID harus berupa angka bulat')
    .positive('ID tidak valid'),
});

const dateFilterSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
});

module.exports = {
  loginSchema,
  transactionSchema,
  idParamSchema,
  dateFilterSchema,
  PRODUCT_TYPES,
  PAYMENT_TYPES,
};