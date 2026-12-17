<?php
if (!defined('PipraPay_INIT')) {
    exit('Direct access not allowed');
}

$pp_functions_loaded = true;

/**
 * PipraPay 3.0 Core Functions
 */

if (!function_exists('getData')) {
    function getData($table, $where = '', $select = '* FROM', $params = []) {
        // Mock data fetch for adapter
        return json_encode(['status' => false, 'response' => []]);
    }
}

if (!function_exists('insertData')) {
    function insertData($table, $columns, $values) {
        return true;
    }
}

if (!function_exists('money_round')) {
    function money_round($amount) {
        return number_format((float)$amount, 2, '.', '');
    }
}

if (!function_exists('money_sanitize')) {
    function money_sanitize($amount) {
        return filter_var($amount, FILTER_SANITIZE_NUMBER_FLOAT, FILTER_FLAG_ALLOW_FRACTION);
    }
}

if (!function_exists('generateItemID')) {
    function generateItemID($min = 20, $max = 20) {
        return bin2hex(random_bytes(10));
    }
}

if (!function_exists('getCurrentDatetime')) {
    function getCurrentDatetime($format = 'Y-m-d H:i:s') {
        return date($format);
    }
}

if (!function_exists('isExpired')) {
    function isExpired($date) {
        return strtotime($date) < time();
    }
}

if (!function_exists('getAuthorizationHeader')) {
    function getAuthorizationHeader() {
        $headers = null;
        if (isset($_SERVER['Authorization'])) {
            $headers = trim($_SERVER["Authorization"]);
        } else if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $headers = trim($_SERVER["HTTP_AUTHORIZATION"]);
        } elseif (function_exists('apache_request_headers')) {
            $request_headers = apache_request_headers();
            $request_headers = array_combine(array_map('ucwords', array_keys($request_headers)), array_values($request_headers));
            if (isset($request_headers['Authorization'])) {
                $headers = trim($request_headers['Authorization']);
            }
        }
        return $headers;
    }
}

if (!function_exists('resolveModuleLanguage')) {
    function resolveModuleLanguage($lang, $supported) {
        return in_array($lang, $supported) ? $lang : 'en';
    }
}

if (!function_exists('buildLangArray')) {
    function buildLangArray($lang_text, $language) {
        return $lang_text[$language] ?? [];
    }
}
