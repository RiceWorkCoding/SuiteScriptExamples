
/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define([
    'N/ui/serverWidget',
    'N/search',
    'N/log',
    'N/record',
    'N/format',
    'N/url',
    'N/runtime'
], function (ui, search, log, record, format, url, runtime) {

    /* ==========================
     * Helper: Currency Formatter
     * ========================== */
    function formatCurrency(amount) {
        return format.format({
            value: amount || 0,
            type: format.Type.CURRENCY
        });
    }

    function onRequest(context) {

        var mode = context.request.parameters.mode || 'report';

        /* ==========================
         * GET — MER Form 
         * ========================== */

        if (context.request.method === 'GET' && mode === 'mer') {

            var form = ui.createForm({
                title: 'Create Monthly Expenditure Report (MER)'
            });

            form.addFieldGroup({
                id: 'custpage_mer_filters',
                label: 'MER Parameters'
            });

            /* ==========================
             * Previous Month Selector
             * ========================== */
            var monthField = form.addField({
                id: 'custpage_mer_month',
                type: ui.FieldType.SELECT,
                label: 'Reporting Month',
                container: 'custpage_mer_filters'
            });

            monthField.addSelectOption({ value: '', text: '' });

            // Populate last 12 months
            var today = new Date();
            for (var i = 1; i <= 12; i++) {
                var d = new Date(today.getFullYear(), today.getMonth() - i, 1);
                var value = (d.getMonth() + 1) + '/' + d.getFullYear();
                var text = d.toLocaleString('default', { month: 'long' }) + ' ' + d.getFullYear();

                monthField.addSelectOption({
                    value: value,
                    text: text
                });
            }

            /* ==========================
             * Budget Selector
             * ========================== */
            form.addField({
                id: 'custpage_mer_budget',
                type: ui.FieldType.SELECT,
                label: 'Budget',
                source: 'customrecord_budget_header', // adjust to your budget record
                container: 'custpage_mer_filters'
            });

            /* ==========================
             * Buttons
             * ========================== */
            form.addSubmitButton({
                label: 'Generate MER'
            });

            form.addButton({
                id: 'custpage_cancel',
                label: 'Cancel',
                functionName: 'goBack'
            });

            form.addField({
                id: 'custpage_mer_back_js',
                type: ui.FieldType.INLINEHTML,
                label: 'inline'
            }).defaultValue =
                '<script>function goBack(){window.history.back();}</script>';

            context.response.writePage(form);
            return;
        }

        /* ==========================
        * GET — Continue DDR 
        * ========================== */

        //Pull and load file from Dates in Initial view of customrecord_program_monthly_ddr
        //Fields custrecord_ddr_start_date, custrecord_ddr_end_date, custrecord_ddr_program

        if (context.request.method === 'GET' && mode === 'continueReport') {

            var form = ui.createForm({
                title: 'Continue DDR'
            });

            form.addFieldGroup({
                id: 'custpage_mer_filters',
                label: 'MER Parameters'
            });

            /* ==========================
             * Previous Month Selector
             * ========================== */
            var monthField = form.addField({
                id: 'custpage_mer_month',
                type: ui.FieldType.SELECT,
                label: 'Reporting Month',
                container: 'custpage_mer_filters'
            });

            monthField.addSelectOption({ value: '', text: '' });

            // Populate last 12 months
            var today = new Date();
            for (var i = 1; i <= 12; i++) {
                var d = new Date(today.getFullYear(), today.getMonth() - i, 1);
                var value = (d.getMonth() + 1) + '/' + d.getFullYear();
                var text = d.toLocaleString('default', { month: 'long' }) + ' ' + d.getFullYear();

                monthField.addSelectOption({
                    value: value,
                    text: text
                });
            }

            /* ==========================
             * Budget Selector
             * ========================== */
            form.addField({
                id: 'custpage_mer_budget',
                type: ui.FieldType.SELECT,
                label: 'Budget',
                source: 'customrecord_budget_header', // adjust to your budget record
                container: 'custpage_mer_filters'
            });

            /* ==========================
             * Buttons
             * ========================== */
            form.addSubmitButton({
                label: 'Save DDR Changes'
            });

            form.addButton({
                id: 'custpage_cancel',
                label: 'Cancel',
                functionName: 'goBack'
            });

            form.addField({
                id: 'custpage_mer_back_js',
                type: ui.FieldType.INLINEHTML,
                label: 'inline'
            }).defaultValue =
                '<script>function goBack(){window.history.back();}</script>';

            context.response.writePage(form);
            return;
        }




        /* ==========================
         * GET — Expenditure Form 
         * ========================== */
        if (context.request.method === 'GET') {

            var form = ui.createForm({ title: 'Expenditure Report Generator' });

            var searchReference = search.load({
                id: 'customsearch_expenditure_report_builder'
            });

            var currentProgram = '';
            var getCurrentProgram = searchReference.run().getRange({ start: 0, end: 1 });
            if (getCurrentProgram.length) {
                currentProgram = getCurrentProgram[0].getText({
                    name: 'line.cseg_npo_fund_p'
                });
            }

            form.addFieldGroup({
                id: 'custpage_start_here',
                label: 'Start Here'
            });

            var currentSetProgram = form.addField({
                id: 'custpage_col_program_starting',
                type: ui.FieldType.TEXT,
                label: 'Saved Search Set To:',
                container: 'custpage_start_here'
            });

            currentSetProgram.defaultValue = currentProgram || '';
            currentSetProgram.updateDisplayType({
                displayType: ui.FieldDisplayType.INLINE
            });

            form.addField({
                id: 'custpage_edit_search_link',
                type: ui.FieldType.INLINEHTML,
                label: 'Edit Search',
                container: 'custpage_start_here'
            }).defaultValue =
                '<div style="font-size:0.75vw; margin:10px 0;">' +
                '<a href="/app/common/search/search.nl?cu=T&e=T&id=2999" target="_blank">' +
                'Edit Expenditure Report Saved Search' +
                '</a>' +
                '</div>';

            form.addFieldGroup({
                id: 'custpage_filters',
                label: 'Report Filters'
            });

            form.addField({
                id: 'custpage_start_date',
                type: ui.FieldType.DATE,
                label: 'Transaction Start Date',
                container: 'custpage_filters'
            });

            form.addField({
                id: 'custpage_end_date',
                type: ui.FieldType.DATE,
                label: 'Transaction End Date',
                container: 'custpage_filters'
            });

            form.addSubmitButton({ label: 'Generate Report' });

            var continueReportUrl = url.resolveScript({
                scriptId: runtime.getCurrentScript().id,
                deploymentId: runtime.getCurrentScript().deploymentId,
                params: {
                    mode: 'continueReport'
                }
            });

            //Send dates and program to continue view so it can pull excel file and load proper transactions
            //May need new script 
            form.addButton({
                id: 'custpage_continue_report',
                label: 'Continue Expenditure Report',
                functionName: 'continueReport'
            });

            form.addField({
                id: 'custpage_continue_report_js',
                type: ui.FieldType.INLINEHTML,
                label: 'inline'
            }).defaultValue =
                '<script>' +
                'function continueReport(){' +
                '  window.location.href = "' + continueReportUrl + '";' +
                '}' +
                '</script>';            


            form.addButton({
                id: 'custpage_refresh_program',
                label: 'Refresh Program',
                functionName: 'refreshProgram'
            });

            form.addField({
                id: 'custpage_refresh_program_script',
                type: ui.FieldType.INLINEHTML,
                label: 'inline'
            }).defaultValue =
                '<script>function refreshProgram(){window.location.reload();}</script>';

            context.response.writePage(form);
            return;
        }

        /* ==========================
         * POST — Results Page
         * ========================== */
        var request = context.request;
        var startDate = request.parameters.custpage_start_date;
        var endDate = request.parameters.custpage_end_date;

        var form = ui.createForm({ title: 'Expenditure Report Results' });

        var expenditureSearch = search.load({
            id: 'customsearch_expenditure_report_builder'
        });

        // var searchColumns = expenditureSearch.columns;

        // log.debug('Search Columns:', {
        //     searchColumns
        // });

        if (startDate && endDate) {
            expenditureSearch.filters.push(
                search.createFilter({
                    name: 'trandate',
                    operator: search.Operator.WITHIN,
                    values: [startDate, endDate]
                })
            );
        }

        var pagedData = expenditureSearch.runPaged({ pageSize: 1000 });

        var accountTotals = {};
        var rowsHtml = '';

        var programId = null;
        var programPercentage = 0;

        pagedData.pageRanges.forEach(function (pageRange) {
            var page = pagedData.fetch({ index: pageRange.index });

            page.data.forEach(function (result) {

                var accountText = result.getText({ name: 'account' }) || 'Unknown';
                var amount = parseFloat(result.getValue({ name: 'amount' })) || 0;

                if (!programId) {
                    programId = result.getValue({ name: 'line.cseg_npo_fund_p' });
                }

                if (!accountTotals[accountText]) {
                    accountTotals[accountText] = 0;
                }
                accountTotals[accountText] += amount;

                //ADD Table data rows here
                rowsHtml +=
                    '<tr>' +
                    '<td>' + (result.getValue({ name: 'trandate' }) || '') + '</td>' +
                    '<td>' + (result.getValue({ name: 'tranid' }) || '') + '</td>' +
                    '<td>' + accountText + '</td>' +
                    '<td>' + (result.getText({ name: 'line.cseg_npo_fund_p' }) || '') + '</td>' +
                    '<td style="text-align:right;">' + formatCurrency(amount) + '</td>' +
                    '</tr>';
            });
        });

        /* ==========================
         * Load Program Record
         * ========================== */
        if (programId) {
            try {
                var programRec = record.load({
                    type: 'customrecord_cseg_npo_fund_p',
                    id: programId,
                    isDynamic: false
                });

                var rawPercent = programRec.getValue({
                    fieldId: 'custrecord_cdc_program_idcrate'
                });

                if (rawPercent !== null && rawPercent !== '') {
                    programPercentage = parseFloat(rawPercent) || 0;
                }

            } catch (e) {
                log.error('Program Load Failed', e);
            }
        }

        /* ==========================
         * Build Summary Rows
         * ========================== */
        var summaryRowsHtml = '';
        var grandTotal = 0;

        Object.keys(accountTotals).forEach(function (account) {
            var total = accountTotals[account];
            grandTotal += total;

            summaryRowsHtml +=
                '<tr>' +
                '<td>' + account + '</td>' +
                '<td style="text-align:right;">' + formatCurrency(total) + '</td>' +
                '</tr>';
        });

        summaryRowsHtml +=
            '<tr style="font-weight:bold; border-top:2px solid #000;">' +
            '<td>Grand Total</td>' +
            '<td style="text-align:right;">' + formatCurrency(grandTotal) + '</td>' +
            '</tr>';

        var allocationAmount = grandTotal * (programPercentage / 100);
        var adjustedGrandTotal = grandTotal + allocationAmount;

        summaryRowsHtml +=
            '<tr>' +
            '<td>IDC Rate</td>' +
            '<td style="text-align:right;">' + programPercentage.toFixed(2) + '%</td>' +
            '</tr>' +
            '<tr>' +
            '<td>IDC</td>' +
            '<td style="text-align:right;">' + formatCurrency(allocationAmount) + '</td>' +
            '</tr>' +
            '<tr style="font-weight:bold; background-color:#f4f4f4;">' +
            '<td>Adjusted Grand Total</td>' +
            '<td style="text-align:right;">' + formatCurrency(adjustedGrandTotal) + '</td>' +
            '</tr>';

        /* ==========================
         * Render Page
         * ========================== */
        form.addField({
            id: 'custpage_summary_and_results',
            type: ui.FieldType.INLINEHTML,
            label: 'Summary'
        }).defaultValue =
            '<h3>Account Summary</h3>' +
            '<table border="1" cellpadding="5" cellspacing="0" style="border-collapse:collapse; width:50%;">' +
            '<tbody>' + summaryRowsHtml + '</tbody>' +
            '</table>' +

            '<div style="margin:10px 0;">' +
            '<button type="button" onclick="toggleResults()" id="toggleResultsBtn">Show Details</button>' +
            '</div>' +

            '<div id="resultsContainer" style="display:none;">' +
            '<table border="1" cellpadding="5" cellspacing="0" style="width:100%; border-collapse:collapse;">' +
            '<thead>' +
            '<tr>' +
            '<th>Date</th>' +
            '<th>Transaction #</th>' +
            '<th>Account</th>' +
            '<th>Program</th>' +
            '<th>Amount</th>' +
            '</tr>' +
            '</thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
            '</table>' +
            '</div>' +

            '<script>' +
            'function toggleResults(){' +
            'var c=document.getElementById("resultsContainer");' +
            'var b=document.getElementById("toggleResultsBtn");' +
            'if(c.style.display==="none"){c.style.display="";b.innerText="Hide Details";}' +
            'else{c.style.display="none";b.innerText="Show Details";}' +
            '}' +
            '</script>';

        form.addButton({
            id: 'custpage_back',
            label: 'Back to Filters',
            functionName: 'goBack'
        });

        form.addButton({
            id: 'custpage_mer_button',
            label: 'Create MER',
            functionName: 'createMER'
        });

        form.addField({
            id: 'custpage_goback_js',
            type: ui.FieldType.INLINEHTML,
            label: 'inline'
        }).defaultValue =
            '<script>function goBack(){window.history.back();}</script>';

        var merUrl = url.resolveScript({
            scriptId: runtime.getCurrentScript().id,
            deploymentId: runtime.getCurrentScript().deploymentId,
            params: {
                mode: 'mer'
            }
        });

        form.addField({
            id: 'custpage_mer_js',
            type: ui.FieldType.INLINEHTML,
            label: 'inline'
        }).defaultValue =
            '<script>' +
            'function createMER(){' +
            '  window.location.href = "' + merUrl + '";' +
            '}' +
            '</script>';


        context.response.writePage(form);
    }

    return { onRequest: onRequest };
});

