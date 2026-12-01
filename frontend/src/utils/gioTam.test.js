import { expect, test } from 'vitest'
import { chuanHoaGioTam, themVaoGioTam, boKhoiGioTam } from './gioTam.js'

test('chuanHoaGioTam chỉ giữ số nguyên dương, bỏ trùng, giữ thứ tự', () => {
  expect(chuanHoaGioTam([3, 8, 3, 1])).toEqual([3, 8, 1])
  expect(chuanHoaGioTam([0, -2, 1.5, '4', null, 5, 2147483648])).toEqual([5])
  expect(chuanHoaGioTam(null)).toEqual([])
  expect(chuanHoaGioTam({ a: 1 })).toEqual([])
  expect(chuanHoaGioTam('[1,2]')).toEqual([])
})

test('themVaoGioTam thêm vào cuối, đã có thì giữ nguyên', () => {
  expect(themVaoGioTam([3, 8], 5)).toEqual([3, 8, 5])
  const cu = [3, 8]
  expect(themVaoGioTam(cu, 3)).toBe(cu)
})

test('boKhoiGioTam bỏ các id cho trước', () => {
  expect(boKhoiGioTam([3, 8, 5], [8])).toEqual([3, 5])
  expect(boKhoiGioTam([3, 8, 5], [8, 3, 9])).toEqual([5])
  expect(boKhoiGioTam([3], [])).toEqual([3])
})
