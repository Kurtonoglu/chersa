import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { phone, code, name, date, time_slot } = await req.json();

    if (!phone || !code || !name || !date || !time_slot) {
      return new Response(JSON.stringify({ success: false, error: 'missing_fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // 1. Verify OTP
    const { data: otp, error: otpError } = await supabase
      .from('otp_codes')
      .select('id, expires_at')
      .eq('phone', phone)
      .eq('code', code)
      .eq('used', false)
      .single();

    if (otpError || !otp) {
      return new Response(JSON.stringify({ success: false, error: 'invalid_otp' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (new Date(otp.expires_at) < new Date()) {
      return new Response(JSON.stringify({ success: false, error: 'invalid_otp' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Mark OTP as used
    await supabase.from('otp_codes').update({ used: true }).eq('id', otp.id);

    // 3. Validate date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(date) < today) {
      return new Response(JSON.stringify({ success: false, error: 'past_date' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 4. Validate time slot is within 09:00–17:30 range
    const validSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
      '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
    ];
    if (!validSlots.includes(time_slot)) {
      return new Response(JSON.stringify({ success: false, error: 'invalid_slot' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 5. Check date is not blocked
    const { data: blocked } = await supabase
      .from('blocked_days')
      .select('id')
      .eq('date', date)
      .single();

    if (blocked) {
      return new Response(JSON.stringify({ success: false, error: 'day_blocked' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 6. Insert appointment (unique index prevents double booking)
    const { error: insertError } = await supabase.from('appointments').insert({
      phone,
      client_name: name,
      date,
      time_slot,
      status: 'confirmed',
    });

    if (insertError) {
      // Unique constraint violation = slot already taken
      if (insertError.code === '23505') {
        return new Response(JSON.stringify({ success: false, error: 'slot_taken' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw insertError;
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ success: false, error: 'internal' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
