// A small helper, since the forward, step back and cancel buttons are all the same thing
// A form which posts an order_id and a status, only the status, the label and the look differ
// Has to match the forms in the templ template (internal/templates/kitchen/board_page.templ one)
function statusForm(orderId, status, className, buttonClass, label, confirmText) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/kitchen/orders/status';
    form.className = className;
    // Only the cancel button has a confirmText, it asks "are you sure" before sending anything
    if (confirmText) {
        form.addEventListener('submit', (e) => {
            if (!confirm(confirmText)) e.preventDefault();
        });
    }

    // Order ID and status is not really meant to be inputted by hand
    // Instead it's gotten from the order itself
    const idInput = document.createElement('input');
    idInput.type = 'hidden';
    idInput.name = 'order_id';
    idInput.value = orderId;
    form.appendChild(idInput);

    const statusInput = document.createElement('input');
    statusInput.type = 'hidden';
    statusInput.name = 'status';
    statusInput.value = status;
    form.appendChild(statusInput);

    // Constructs the button (as in the clickable component)
    const button = document.createElement('button');
    button.type = 'submit';
    button.className = buttonClass;
    button.textContent = label;
    form.appendChild(button);

    return form;
}

async function pollKitchenBoard() {
    // Gets the order board the HTML object, if there is none, returns without breaking anything.
    const board = document.getElementById('order-board');
    if (!board) return;

    try {
        const response = await fetch('/kitchen/orders/poll');
        if (!response.ok) return;
        const orders = await response.json();

        board.innerHTML = '';

        // Obviously, if there are no orders (the list has 0 items)
        // !orders is only a safeguard, in case no list arrives at all
        if (!orders || orders.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'col-span-full rounded-xl border border-dashed gms-border-medium p-10 text-center gms-type-note';
            empty.textContent = 'No active orders.';
            board.appendChild(empty);
            return;
        }

        // For every order, reconstructs the display.
        orders.forEach((order) => {
            // Components have to match the ones on the templ templates
            // Otherwise first one upon opening the screen will differ than the ones later on
            // The order card box part, the one, contained all else
            const card = document.createElement('section');
            card.className = 'flex flex-col overflow-hidden rounded-xl border gms-border-medium gms-dark-bg gms-light-text shadow-lg';

            // the "table name" + status part
            const header = document.createElement('div');
            header.className = 'flex items-center justify-between border-b gms-border-medium px-4 py-3';
            const tableSpan = document.createElement('h2');
            tableSpan.className = 'gms-type-heading';
            // Gets the table number from the order
            // Table 0 means no table (take-out), has to match tableLabel in the templ template
            tableSpan.textContent = order.table_number === 0 ? 'Take-Out' : 'Table ' + order.table_number;
            const statusSpan = document.createElement('span');
            // And it's status on the other side
            statusSpan.className = 'gms-type-badge uppercase gms-demo-accent-text';
            statusSpan.textContent = order.status;
            // Actually puts them inside the header part
            header.appendChild(tableSpan);
            header.appendChild(statusSpan);

            // Part below the header box thingy, the actual body
            const body = document.createElement('div');
            body.className = 'flex flex-1 flex-col p-4';

            // Part which tells which order it is (number) and it's date, for little extra prioritizing for the chef
            const meta = document.createElement('p');
            meta.className = 'mb-3 gms-type-small opacity-80';
            meta.textContent = 'Order #' + order.order_number + ' — ' + order.created_at;
            body.appendChild(meta);

            // Actual list of items in the order written as amount x unit.
            // Note, if the order was adjusted, it will repeat the item.
            // As in 4x Pink Soup, when line below it can be 2x Pink Soup, when line below it can be 3x Pink Soup
            const list = document.createElement('ul');
            list.className = 'mb-3 space-y-1 gms-type-body';
            (order.items || []).forEach((item) => {
                const li = document.createElement('li');
                const qty = document.createElement('span');
                qty.className = 'gms-type-bold';
                qty.textContent = item.quantity + 'x';
                // Actually appends the quantity to the box
                li.appendChild(qty);
                // And actually appends the name of the item to be box
                li.appendChild(document.createTextNode(' ' + item.name));
                // Finally, if the notes exists (FOR ITEM), it adds them, if not, there is nothing
                if (item.notes) {
                    const noteSpan = document.createElement('span');
                    noteSpan.className = 'block pl-4 gms-type-small opacity-80';
                    noteSpan.textContent = item.notes;
                    // Actually appends the notes there
                    li.appendChild(noteSpan);
                }
                list.appendChild(li);
            });
            body.appendChild(list);

            // Orders notes (FOR ORDER)
            if (order.notes) {
                const noteP = document.createElement('p');
                noteP.className = 'mb-3 gms-type-note';
                noteP.textContent = 'Note: ' + order.notes;
                body.appendChild(noteP);
            }

            // The forward button, once again, it has to match the one in the templ template
            // (internal/templates/kitchen/board_page.templ one)
            if (order.next_status) {
                body.appendChild(statusForm(order.id, order.next_status, 'mt-auto',
                    'w-full cursor-pointer rounded-lg border px-3 py-2 gms-type-bold shadow-md gms-btn-submit gms-border-medium', order.next_status_label));
            }

            // The "oops" buttons: step back (for a mis-click) and cancel, each only if the order allows it
            // Cancel asks for a confirmation first. Note that the confirm window pauses the 4 second timer,
            // so the board will not be rebuilt under the chef's finger while the question is open
            if (order.prev_status || order.can_cancel) {
                const row = document.createElement('div');
                row.className = 'mt-2 flex gap-2';
                if (order.prev_status) {
                    row.appendChild(statusForm(order.id, order.prev_status, 'flex-1',
                        'w-full cursor-pointer rounded-lg border px-3 py-1 gms-type-bold shadow-md gms-btn-clear gms-border-medium', order.prev_status_label));
                }
                if (order.can_cancel) {
                    row.appendChild(statusForm(order.id, 'cancelled', 'flex-1',
                        'w-full cursor-pointer rounded-lg border px-3 py-1 gms-type-bold shadow-md gms-btn-clear gms-border-medium', 'Cancel Order', 'Cancel this order?'));
                }
                body.appendChild(row);
            }

            // Constructs the full card from its parts
            card.appendChild(header);
            card.appendChild(body);
            board.appendChild(card);
        });
    } catch (e) {
        // Network hiccup — try again next poll.
    }
}

// Fires the script every 4 seconds, realistically, could be set even longer
// Because humans are pretty rubbish event listeners
// Like, kitchen staff or a singular chef will probably either have his hands full and not react instantly
// Or on a slow day, will be half bored and also notice slowly - nobody have their eyes glued to the dashboard 24/7.
setInterval(pollKitchenBoard, 4000);