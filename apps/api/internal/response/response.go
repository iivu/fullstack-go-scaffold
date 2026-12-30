package response

import (
	"context"
	"errors"
	"net/http"

	"fullstack-go-scaffold/apps/api/internal/store"
	"fullstack-go-scaffold/apps/api/internal/types"
)

const (
	CodeOK = 0
	MsgOK  = "ok"
)

// ErrorResp matches the unified { code, msg, data } response envelope.
type ErrorResp struct {
	Code int    `json:"code"`
	Msg  string `json:"msg"`
	Data any    `json:"data"`
}

// CodeError represents a business error with an explicit error code.
type CodeError struct {
	Code int
	Msg  string
}

func NewCodeError(code int, msg string) *CodeError {
	return &CodeError{Code: code, Msg: msg}
}

func (e *CodeError) Error() string {
	return e.Msg
}

// OkBase returns the standard success envelope fields.
func OkBase() types.BaseResp {
	return types.BaseResp{
		Code: CodeOK,
		Msg:  MsgOK,
	}
}

// ErrorHandlerCtx converts errors into the unified { code, msg, data } payload.
func ErrorHandlerCtx(_ context.Context, err error) (int, any) {
	if codeErr, ok := errors.AsType[*CodeError](err); ok {
		return http.StatusOK, ErrorResp{
			Code: codeErr.Code,
			Msg:  codeErr.Msg,
			Data: nil,
		}
	}
	if errors.Is(err, store.ErrEmptyTitle) {
		return http.StatusBadRequest, ErrorResp{
			Code: http.StatusBadRequest,
			Msg:  err.Error(),
			Data: nil,
		}
	}
	if errors.Is(err, store.ErrNotFound) {
		return http.StatusNotFound, ErrorResp{
			Code: http.StatusNotFound,
			Msg:  err.Error(),
			Data: nil,
		}
	}
	return http.StatusInternalServerError, ErrorResp{
		Code: http.StatusInternalServerError,
		Msg:  err.Error(),
		Data: nil,
	}
}
