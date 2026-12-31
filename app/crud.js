// =========================================
// CRUD HELPER
// =========================================

const Crud = {

    async getAll(
        table,
        options = {}
    ) {

        let query =
            supabaseClient
            .from(table)
            .select(options.select || "*");

        if (options.order) {

            options.order.forEach(order => {

                query =
                    query.order(
                        order.column,
                        {
                            ascending:
                                order.ascending
                        }
                    );

            });

        }

        const {

            data,

            error

        } = await query;

        if (error) throw error;

        return data || [];

    },

    async getById(
        table,
        id
    ) {

        const {

            data,

            error

        } =
        await supabaseClient

        .from(table)

        .select("*")

        .eq("id", id)

        .single();

        if (error) throw error;

        return data;

    },

    async create(
        table,
        payload
    ) {

        const {

            data,

            error

        } =
        await supabaseClient

        .from(table)

        .insert(payload)

        .select()

        .single();

        if (error) throw error;

        return data;

    },

    async update(
        table,
        id,
        payload
    ) {

        const {

            data,

            error

        } =
        await supabaseClient

        .from(table)

        .update(payload)

        .eq("id", id)

        .select()

        .single();

        if (error) throw error;

        return data;

    },

    async remove(
        rpcFunction,
        params
    ) {

        const {

            error

        } =
        await supabaseClient.rpc(

            rpcFunction,

            params

        );

        if (error) throw error;

    }

};