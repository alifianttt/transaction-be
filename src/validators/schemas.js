const { z } = require('zod');

const loginSchema = z.object({
  username: z.string({ error: () => 'Username wajib diisi' })
    .trim()
    .min(1, 'Username wajib diisi'),
  password: z.string({ error: () => 'Password wajib diisi' })
    .min(1, 'Password wajib diisi'),
});

const PRODUCT_TYPES = ['Oli', 'Tambal Ban', 'Asuransi'];
const PAYMENT_TYPES = ['Gopay', 'e-money', 'Shopee', 'Cash'];

const transactionSchema = z.object({
  tanggal_transaksi: z.union([z.string(), z.date()], {
    error: () => 'Tanggal transaksi wajib diisi',
  })
    .refine((val) => String(val).trim().length > 0, 'Tanggal transaksi wajib diisi')
    .transform((val) => new Date(val))
    .refine((date) => !isNaN(date.getTime()), 'Format tanggal transaksi tidak valid'),

  jenis_produk: z.enum(PRODUCT_TYPES, {
    error: (issue) => {
      if (issue.input === undefined) return 'Jenis produk wajib dipilih';
      return `Jenis produk tidak valid. Pilihan: ${PRODUCT_TYPES.join(', ')}`;
    },
  }),

  quantitas: z.coerce.number({ error: () => 'Quantitas wajib diisi' })
    .int('Quantitas harus berupa bilangan bulat')
    .min(1, 'Quantitas harus minimal 1'),

  tipe_pembayaran: z.enum(PAYMENT_TYPES, {
    error: (issue) => {
      if (issue.input === undefined) return 'Tipe pembayaran wajib dipilih';
      return `Tipe pembayaran tidak valid. Pilihan: ${PAYMENT_TYPES.join(', ')}`;
    },
  }),
});

const idParamSchema = z.object({
  id: z.coerce.number({ error: () => 'ID harus berupa angka' })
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